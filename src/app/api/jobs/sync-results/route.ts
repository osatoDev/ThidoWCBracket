import { count, eq, gt, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, hasDatabase } from "@/db";
import { emailEvents, matches, picks, users } from "@/db/schema";
import MatchProgressEmail from "@/emails/match-progress";
import { getResend } from "@/lib/resend";
import { roundPoints, type Round } from "@/lib/tournament";

type FeedMatch = {
  id: number;
  round: Round;
  homeCode: string;
  awayCode: string;
  homeScore: number | null;
  awayScore: number | null;
  winnerCode: string | null;
  status: "scheduled" | "live" | "completed";
  kickoff: string;
  venue: string;
  updatedAt: string;
};

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret && request.headers.get("authorization") === `Bearer ${secret}`);
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDatabase()) return NextResponse.json({ error: "Database is not configured" }, { status: 503 });

  const feedUrl = process.env.FOOTBALL_DATA_API_URL;
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  if (!feedUrl || !apiKey) {
    return NextResponse.json({ error: "Results feed is not configured" }, { status: 503 });
  }

  const response = await fetch(feedUrl, {
    headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) {
    return NextResponse.json({ error: `Results provider returned ${response.status}` }, { status: 502 });
  }

  const payload = (await response.json()) as { matches?: FeedMatch[] };
  const feedMatches = payload.matches ?? [];
  const db = getDb();
  const completedIds: number[] = [];

  for (const incoming of feedMatches) {
    const previous = await db.query.matches.findFirst({ where: eq(matches.id, incoming.id) });
    const newlyCompleted = incoming.status === "completed" && previous?.status !== "completed";

    await db
      .insert(matches)
      .values({
        id: incoming.id,
        round: incoming.round,
        homeCode: incoming.homeCode,
        awayCode: incoming.awayCode,
        homeScore: incoming.homeScore,
        awayScore: incoming.awayScore,
        winnerCode: incoming.winnerCode,
        status: incoming.status,
        kickoff: new Date(incoming.kickoff),
        venue: incoming.venue,
        sourceUpdatedAt: new Date(incoming.updatedAt),
      })
      .onConflictDoUpdate({
        target: matches.id,
        set: {
          homeCode: incoming.homeCode,
          awayCode: incoming.awayCode,
          homeScore: incoming.homeScore,
          awayScore: incoming.awayScore,
          winnerCode: incoming.winnerCode,
          status: incoming.status,
          sourceUpdatedAt: new Date(incoming.updatedAt),
          updatedAt: new Date(),
        },
      });

    if (newlyCompleted && incoming.winnerCode) {
      completedIds.push(incoming.id);
      await scoreMatch(incoming);
    }
  }

  async function scoreMatch(match: FeedMatch) {
    const pointsAvailable = roundPoints[match.round];
    const matchPicks = await db.query.picks.findMany({ where: eq(picks.matchId, match.id) });

    for (const pick of matchPicks) {
      const correct = pick.teamCode === match.winnerCode;
      const pointsEarned = correct ? pointsAvailable : 0;
      await db
        .update(picks)
        .set({ isCorrect: correct, awardedPoints: pointsEarned, updatedAt: new Date() })
        .where(eq(picks.id, pick.id));

      if (pointsEarned > 0) {
        await db
          .update(users)
          .set({
            points: sql`${users.points} + ${pointsEarned}`,
            correctPicks: sql`${users.correctPicks} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(users.id, pick.userId));
      }

      await sendProgressEmail(match, pick.userId, correct, pointsEarned);
    }
  }

  async function sendProgressEmail(match: FeedMatch, userId: string, correct: boolean, pointsEarned: number) {
    if (!process.env.RESEND_API_KEY) return;
    const recipient = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (!recipient?.emailUpdates || !recipient.emailVerified) return;

    const sent = await db.query.emailEvents.findFirst({
      where: sql`${emailEvents.userId} = ${userId} and ${emailEvents.matchId} = ${match.id}`,
    });
    if (sent) return;

    const [{ value: higherScores }] = await db
      .select({ value: count() })
      .from(users)
      .where(gt(users.points, recipient.points));
    const rank = Number(higherScores) + 1;
    const fixture = `${match.homeCode} vs ${match.awayCode}`;
    const result = `${match.homeScore ?? "–"}–${match.awayScore ?? "–"}`;

    const { data, error } = await getResend().emails.send(
      {
        from: process.env.EMAIL_FROM ?? "ThidoWCBracket <onboarding@resend.dev>",
        to: recipient.email,
        subject: `${correct ? "Correct pick" : "Bracket update"} · ${fixture}`,
        react: MatchProgressEmail({
          username: recipient.username,
          fixture,
          result,
          correct,
          pointsEarned,
          totalPoints: recipient.points,
          rank,
          rankChange: 0,
        }),
      },
      { headers: { "Idempotency-Key": `match-${match.id}-user-${userId}` } },
    );
    if (error) throw new Error(error.message);

    await db.insert(emailEvents).values({
      userId,
      matchId: match.id,
      providerId: data?.id,
    });
  }

  return NextResponse.json({ synced: feedMatches.length, newlyCompleted: completedIds });
}

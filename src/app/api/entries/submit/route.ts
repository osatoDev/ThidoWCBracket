import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, hasDatabase } from "@/db";
import { picks, users, verificationTokens } from "@/db/schema";
import VerifyBracketEmail from "@/emails/verify-bracket";
import { countries } from "@/lib/countries";
import type { BracketParticipant } from "@/lib/participant";
import { getResend } from "@/lib/resend";
import { getTeam, tournamentMatches } from "@/lib/tournament";

type Submission = {
  participant?: BracketParticipant;
  picks?: Record<string, string>;
};

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function POST(request: Request) {
  const body = (await request.json()) as Submission;
  const participant = body.participant;
  const submittedPicks = body.picks ?? {};

  if (!participant || !USERNAME_PATTERN.test(participant.username)) {
    return NextResponse.json({ error: "Choose a valid leaderboard name." }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(participant.email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const country = countries.find(([code]) => code === participant.countryCode);
  if (!country) {
    return NextResponse.json({ error: "Choose a valid country." }, { status: 400 });
  }

  const validPicks = Object.entries(submittedPicks).flatMap(([matchIdValue, teamCode]) => {
    const matchId = Number(matchIdValue);
    const match = tournamentMatches.find((candidate) => candidate.id === matchId);
    if (!match || !getTeam(teamCode) || match.status === "completed" || new Date(match.kickoff).getTime() <= Date.now()) {
      return [];
    }
    return [{ matchId, teamCode }];
  });

  if (validPicks.length === 0) {
    return NextResponse.json({ error: "Make at least one available pick before submitting." }, { status: 400 });
  }

  if (!hasDatabase() || !process.env.RESEND_API_KEY) {
    return NextResponse.json({ ok: true, delivery: "demo" });
  }

  const db = getDb();
  const normalizedEmail = participant.email.trim().toLowerCase();
  const userId = `email_${hash(normalizedEmail).slice(0, 32)}`;

  try {
    await db
      .insert(users)
      .values({
        id: userId,
        email: normalizedEmail,
        username: participant.username,
        countryCode: country[0],
        countryName: country[1],
        emailVerified: false,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          username: participant.username,
          countryCode: country[0],
          countryName: country[1],
          updatedAt: new Date(),
        },
      });

    for (const pick of validPicks) {
      await db
        .insert(picks)
        .values({ userId, matchId: pick.matchId, teamCode: pick.teamCode })
        .onConflictDoUpdate({
          target: [picks.userId, picks.matchId],
          set: { teamCode: pick.teamCode, updatedAt: new Date() },
        });
    }

    const rawToken = randomBytes(32).toString("base64url");
    const tokenHash = hash(rawToken);
    await db.insert(verificationTokens).values({
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
    const verificationUrl = `${appUrl}/verify?token=${encodeURIComponent(rawToken)}`;
    const { error } = await getResend().emails.send(
      {
        from: process.env.EMAIL_FROM ?? "ThidoWCBracket <onboarding@resend.dev>",
        to: normalizedEmail,
        subject: "Confirm your 2026 World Cup bracket",
        react: VerifyBracketEmail({
          username: participant.username,
          verificationUrl,
        }),
      },
      { headers: { "Idempotency-Key": `bracket-verification-${tokenHash}` } },
    );
    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true, delivery: "email" });
  } catch (error) {
    console.error("Bracket submission failed", error);
    return NextResponse.json(
      { error: "We could not submit the bracket. The username may already be taken." },
      { status: 409 },
    );
  }
}

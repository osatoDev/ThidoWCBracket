import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, hasDatabase } from "@/db";
import { users } from "@/db/schema";

export async function GET() {
  if (!hasDatabase()) {
    return NextResponse.json({ source: "demo", players: [] });
  }

  const players = await getDb()
    .select({
      username: users.username,
      countryCode: users.countryCode,
      countryName: users.countryName,
      points: users.points,
      correctPicks: users.correctPicks,
    })
    .from(users)
    .where(eq(users.emailVerified, true))
    .orderBy(desc(users.points), desc(users.correctPicks))
    .limit(100);

  return NextResponse.json({
    source: "database",
    players: players.map((player, index) => ({ rank: index + 1, ...player })),
  });
}

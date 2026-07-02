import "dotenv/config";
import { getDb } from "@/db";
import { matches } from "@/db/schema";
import { resolveStaticTeamCode, tournamentMatches } from "@/lib/tournament-server";

async function seed() {
  const db = getDb();
  for (const match of tournamentMatches) {
    await db
      .insert(matches)
      .values({
        id: match.id,
        round: match.round,
        homeCode: resolveStaticTeamCode(match.home),
        awayCode: resolveStaticTeamCode(match.away),
        winnerCode: match.winner,
        status: match.status,
        kickoff: new Date(match.kickoff),
        venue: match.venue,
      })
      .onConflictDoUpdate({
        target: matches.id,
        set: {
          round: match.round,
          homeCode: resolveStaticTeamCode(match.home),
          awayCode: resolveStaticTeamCode(match.away),
          winnerCode: match.winner,
          status: match.status,
          kickoff: new Date(match.kickoff),
          venue: match.venue,
          updatedAt: new Date(),
        },
      });
  }
  console.log(`Seeded ${tournamentMatches.length} knockout matches.`);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});

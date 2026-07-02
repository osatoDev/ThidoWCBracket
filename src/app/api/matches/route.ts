import { NextResponse } from "next/server";
import { tournamentMatches } from "@/lib/tournament";

export async function GET() {
  return NextResponse.json({
    source: "seed",
    syncedAt: new Date().toISOString(),
    matches: tournamentMatches,
  });
}

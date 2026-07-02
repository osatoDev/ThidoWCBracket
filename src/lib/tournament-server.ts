export { tournamentMatches } from "@/lib/tournament";
import type { MatchSlot } from "@/lib/tournament";

export function resolveStaticTeamCode(slot: MatchSlot) {
  return slot.kind === "team" ? slot.team.code : null;
}

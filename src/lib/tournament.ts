export type Round = "Round of 32" | "Round of 16" | "Quarter-finals" | "Semi-finals" | "Final";

export type Team = {
  code: string;
  name: string;
  flag: string;
};

export type MatchSlot =
  | { kind: "team"; team: Team }
  | { kind: "winner"; matchId: number };

export type TournamentMatch = {
  id: number;
  round: Round;
  home: MatchSlot;
  away: MatchSlot;
  kickoff: string;
  venue: string;
  status: "completed" | "scheduled";
  winner?: string;
  score?: string;
};

const team = (code: string, name: string, flag: string): Team => ({ code, name, flag });
const fixed = (value: Team): MatchSlot => ({ kind: "team", team: value });
const winner = (matchId: number): MatchSlot => ({ kind: "winner", matchId });

export const teams = {
  RSA: team("RSA", "South Africa", "🇿🇦"),
  CAN: team("CAN", "Canada", "🇨🇦"),
  GER: team("GER", "Germany", "🇩🇪"),
  PAR: team("PAR", "Paraguay", "🇵🇾"),
  NED: team("NED", "Netherlands", "🇳🇱"),
  MAR: team("MAR", "Morocco", "🇲🇦"),
  BRA: team("BRA", "Brazil", "🇧🇷"),
  JPN: team("JPN", "Japan", "🇯🇵"),
  FRA: team("FRA", "France", "🇫🇷"),
  SWE: team("SWE", "Sweden", "🇸🇪"),
  CIV: team("CIV", "Côte d’Ivoire", "🇨🇮"),
  NOR: team("NOR", "Norway", "🇳🇴"),
  MEX: team("MEX", "Mexico", "🇲🇽"),
  ECU: team("ECU", "Ecuador", "🇪🇨"),
  ENG: team("ENG", "England", "🏴"),
  COD: team("COD", "Congo DR", "🇨🇩"),
  USA: team("USA", "USA", "🇺🇸"),
  BIH: team("BIH", "Bosnia & Herz.", "🇧🇦"),
  BEL: team("BEL", "Belgium", "🇧🇪"),
  SEN: team("SEN", "Senegal", "🇸🇳"),
  POR: team("POR", "Portugal", "🇵🇹"),
  CRO: team("CRO", "Croatia", "🇭🇷"),
  ESP: team("ESP", "Spain", "🇪🇸"),
  AUT: team("AUT", "Austria", "🇦🇹"),
  SUI: team("SUI", "Switzerland", "🇨🇭"),
  ALG: team("ALG", "Algeria", "🇩🇿"),
  ARG: team("ARG", "Argentina", "🇦🇷"),
  CPV: team("CPV", "Cabo Verde", "🇨🇻"),
  COL: team("COL", "Colombia", "🇨🇴"),
  GHA: team("GHA", "Ghana", "🇬🇭"),
  AUS: team("AUS", "Australia", "🇦🇺"),
  EGY: team("EGY", "Egypt", "🇪🇬"),
} satisfies Record<string, Team>;

export const roundOrder: Round[] = [
  "Round of 32",
  "Round of 16",
  "Quarter-finals",
  "Semi-finals",
  "Final",
];

export const roundPoints: Record<Round, number> = {
  "Round of 32": 1,
  "Round of 16": 2,
  "Quarter-finals": 4,
  "Semi-finals": 8,
  Final: 16,
};

export const tournamentMatches: TournamentMatch[] = [
  { id: 73, round: "Round of 32", home: fixed(teams.RSA), away: fixed(teams.CAN), kickoff: "2026-06-28T19:00:00Z", venue: "Los Angeles", status: "completed", winner: "CAN", score: "0–1" },
  { id: 74, round: "Round of 32", home: fixed(teams.GER), away: fixed(teams.PAR), kickoff: "2026-06-29T20:30:00Z", venue: "Boston", status: "completed", winner: "PAR", score: "PEN" },
  { id: 75, round: "Round of 32", home: fixed(teams.NED), away: fixed(teams.MAR), kickoff: "2026-06-30T01:00:00Z", venue: "Monterrey", status: "completed", winner: "MAR", score: "PEN" },
  { id: 76, round: "Round of 32", home: fixed(teams.BRA), away: fixed(teams.JPN), kickoff: "2026-06-30T01:00:00Z", venue: "Houston", status: "completed", winner: "BRA", score: "2–1" },
  { id: 77, round: "Round of 32", home: fixed(teams.FRA), away: fixed(teams.SWE), kickoff: "2026-06-30T21:00:00Z", venue: "New York/New Jersey", status: "completed", winner: "FRA" },
  { id: 78, round: "Round of 32", home: fixed(teams.CIV), away: fixed(teams.NOR), kickoff: "2026-06-30T17:00:00Z", venue: "Dallas", status: "completed", winner: "NOR" },
  { id: 79, round: "Round of 32", home: fixed(teams.MEX), away: fixed(teams.ECU), kickoff: "2026-07-01T01:00:00Z", venue: "Mexico City", status: "completed", winner: "MEX" },
  { id: 80, round: "Round of 32", home: fixed(teams.ENG), away: fixed(teams.COD), kickoff: "2026-07-01T16:00:00Z", venue: "Atlanta", status: "completed", winner: "ENG", score: "2–1" },
  { id: 81, round: "Round of 32", home: fixed(teams.USA), away: fixed(teams.BIH), kickoff: "2026-07-02T00:00:00Z", venue: "San Francisco Bay Area", status: "scheduled" },
  { id: 82, round: "Round of 32", home: fixed(teams.BEL), away: fixed(teams.SEN), kickoff: "2026-07-01T20:00:00Z", venue: "Seattle", status: "scheduled" },
  { id: 83, round: "Round of 32", home: fixed(teams.POR), away: fixed(teams.CRO), kickoff: "2026-07-02T23:00:00Z", venue: "Toronto", status: "scheduled" },
  { id: 84, round: "Round of 32", home: fixed(teams.ESP), away: fixed(teams.AUT), kickoff: "2026-07-02T19:00:00Z", venue: "Los Angeles", status: "scheduled" },
  { id: 85, round: "Round of 32", home: fixed(teams.SUI), away: fixed(teams.ALG), kickoff: "2026-07-03T03:00:00Z", venue: "Vancouver", status: "scheduled" },
  { id: 86, round: "Round of 32", home: fixed(teams.ARG), away: fixed(teams.CPV), kickoff: "2026-07-03T18:00:00Z", venue: "Miami", status: "scheduled" },
  { id: 87, round: "Round of 32", home: fixed(teams.COL), away: fixed(teams.GHA), kickoff: "2026-07-03T22:00:00Z", venue: "Kansas City", status: "scheduled" },
  { id: 88, round: "Round of 32", home: fixed(teams.AUS), away: fixed(teams.EGY), kickoff: "2026-07-04T01:30:00Z", venue: "Dallas", status: "scheduled" },
  { id: 89, round: "Round of 16", home: winner(74), away: winner(77), kickoff: "2026-07-04T21:00:00Z", venue: "Philadelphia", status: "scheduled" },
  { id: 90, round: "Round of 16", home: winner(73), away: winner(75), kickoff: "2026-07-04T17:00:00Z", venue: "Houston", status: "scheduled" },
  { id: 91, round: "Round of 16", home: winner(76), away: winner(78), kickoff: "2026-07-05T20:00:00Z", venue: "New York/New Jersey", status: "scheduled" },
  { id: 92, round: "Round of 16", home: winner(79), away: winner(80), kickoff: "2026-07-06T00:00:00Z", venue: "Mexico City", status: "scheduled" },
  { id: 93, round: "Round of 16", home: winner(83), away: winner(84), kickoff: "2026-07-06T19:00:00Z", venue: "Dallas", status: "scheduled" },
  { id: 94, round: "Round of 16", home: winner(81), away: winner(82), kickoff: "2026-07-07T00:00:00Z", venue: "Seattle", status: "scheduled" },
  { id: 95, round: "Round of 16", home: winner(86), away: winner(88), kickoff: "2026-07-07T16:00:00Z", venue: "Atlanta", status: "scheduled" },
  { id: 96, round: "Round of 16", home: winner(85), away: winner(87), kickoff: "2026-07-07T20:00:00Z", venue: "Vancouver", status: "scheduled" },
  { id: 97, round: "Quarter-finals", home: winner(89), away: winner(90), kickoff: "2026-07-09T20:00:00Z", venue: "Boston", status: "scheduled" },
  { id: 98, round: "Quarter-finals", home: winner(93), away: winner(94), kickoff: "2026-07-10T19:00:00Z", venue: "Los Angeles", status: "scheduled" },
  { id: 99, round: "Quarter-finals", home: winner(91), away: winner(92), kickoff: "2026-07-11T21:00:00Z", venue: "Miami", status: "scheduled" },
  { id: 100, round: "Quarter-finals", home: winner(95), away: winner(96), kickoff: "2026-07-12T01:00:00Z", venue: "Kansas City", status: "scheduled" },
  { id: 101, round: "Semi-finals", home: winner(97), away: winner(98), kickoff: "2026-07-14T19:00:00Z", venue: "Dallas", status: "scheduled" },
  { id: 102, round: "Semi-finals", home: winner(99), away: winner(100), kickoff: "2026-07-15T19:00:00Z", venue: "Atlanta", status: "scheduled" },
  { id: 104, round: "Final", home: winner(101), away: winner(102), kickoff: "2026-07-19T19:00:00Z", venue: "New York/New Jersey", status: "scheduled" },
];

export function getTeam(code?: string) {
  return Object.values(teams).find((item) => item.code === code);
}

import { ArrowDown, ArrowUp, Minus, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const leaders = [
  { rank: 1, move: "up", user: "AtlasLion", country: "🇲🇦 Morocco", points: 18, correct: "7/8", possible: 80, champion: "Morocco" },
  { rank: 2, move: "same", user: "MaplePress", country: "🇨🇦 Canada", points: 17, correct: "7/8", possible: 79, champion: "Brazil" },
  { rank: 3, move: "up", user: "SeleçãoSam", country: "🇧🇷 Brazil", points: 16, correct: "6/8", possible: 78, champion: "Brazil" },
  { rank: 4, move: "down", user: "LesBleus26", country: "🇫🇷 France", points: 15, correct: "6/8", possible: 77, champion: "France" },
  { rank: 5, move: "same", user: "FootyNomad", country: "🇵🇹 Portugal", points: 14, correct: "6/8", possible: 76, champion: "Argentina" },
];

export function Leaderboard() {
  return (
    <section id="leaderboard" className="leaderboard-section" aria-labelledby="leaderboard-title">
      <div className="section-heading">
        <div>
          <Badge>Global standings</Badge>
          <h2 id="leaderboard-title">The world is watching</h2>
          <p>Ranked by points, then correct picks. Standings refresh when a result becomes official.</p>
        </div>
        <a className="text-link" href="#leaderboard">View all 12,482 players <span>→</span></a>
      </div>
      <div className="leaderboard-card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Country</th>
                <th>Points</th>
                <th>Correct picks</th>
                <th>Max possible</th>
                <th>Champion pick</th>
              </tr>
            </thead>
            <tbody>
              {leaders.map((leader) => (
                <tr key={leader.user}>
                  <td>
                    <span className={leader.rank === 1 ? "rank rank-first" : "rank"}>
                      {leader.rank === 1 && <Trophy size={13} />}
                      {leader.rank}
                    </span>
                  </td>
                  <td><strong>{leader.user}</strong></td>
                  <td>{leader.country}</td>
                  <td className="metric metric-accent">{leader.points}</td>
                  <td className="metric">{leader.correct}</td>
                  <td className="metric">{leader.possible}</td>
                  <td>
                    <span className="champion-cell">{leader.champion}</span>
                    <span className={`movement movement-${leader.move}`}>
                      {leader.move === "up" ? <ArrowUp size={12} /> : leader.move === "down" ? <ArrowDown size={12} /> : <Minus size={12} />}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

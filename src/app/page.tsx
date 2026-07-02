import Image from "next/image";
import { BracketBoard } from "@/components/bracket-board";
import { Leaderboard } from "@/components/leaderboard";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <main>
      <div className="page-shell">
        <SiteHeader />
        <BracketBoard now={new Date().toISOString()} />
        <Leaderboard />

        <footer>
          <Image src="/thido-logo.svg" width={180} height={45} alt="Thido" />
          <p>2026 World Cup predictions. Made for the beautiful game.</p>
          <div><a href="#">Privacy</a><a href="#">Rules</a><a href="#">Contact</a></div>
        </footer>
      </div>
    </main>
  );
}

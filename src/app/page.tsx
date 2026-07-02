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
          <span className="footer-brand">
            <Image className="theme-logo theme-logo-dark" src="/thido-logo.svg" width={200} height={50} alt="ThidoWCBracket" />
            <Image className="theme-logo theme-logo-light" src="/thido-logo-light.svg" width={200} height={50} alt="ThidoWCBracket" />
          </span>
          <p>2026 World Cup predictions. Made for the beautiful game.</p>
          <div><a href="#">Privacy</a><a href="#">Rules</a><a href="#">Contact</a></div>
        </footer>
      </div>
    </main>
  );
}

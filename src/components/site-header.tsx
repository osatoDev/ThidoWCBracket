import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" aria-label="Thido home" className="brand-link">
        <Image className="theme-logo theme-logo-dark" src="/thido-logo.svg" width={240} height={60} alt="Thido World Cup Bracket" priority />
        <Image className="theme-logo theme-logo-light" src="/thido-logo-light.svg" width={240} height={60} alt="Thido World Cup Bracket" priority />
      </Link>
      <nav aria-label="Main navigation" className="main-nav">
        <a href="#bracket">2026 bracket</a>
        <a href="#leaderboard">Leaderboard</a>
      </nav>
      <ThemeToggle />
    </header>
  );
}

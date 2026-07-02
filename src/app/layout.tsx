import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thido — 2026 World Cup Bracket",
  description: "Pick the 2026 World Cup knockout winners, follow every result, and climb the global leaderboard.",
  openGraph: {
    title: "Thido 2026 World Cup Bracket",
    description: "Your road to the final starts here.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{const saved=localStorage.getItem("thido-theme");document.documentElement.dataset.theme=saved==="light"||saved==="dark"?saved:matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}catch{}`}
        </Script>
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}

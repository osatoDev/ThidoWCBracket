import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "ThidoWCBracket — 2026 World Cup",
  description: "Pick the 2026 World Cup knockout winners, follow every result, and climb the global leaderboard.",
  openGraph: {
    title: "ThidoWCBracket — 2026 World Cup",
    description: "Your road to the final starts here.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{document.documentElement.dataset.theme=localStorage.getItem("thidowcbracket-theme")==="dark"?"dark":"light"}catch{}`}
        </Script>
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}

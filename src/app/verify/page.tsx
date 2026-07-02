import Image from "next/image";
import Link from "next/link";
import { createHash } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { getDb, hasDatabase } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import { Card } from "@/components/ui/card";

function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  let verified = false;

  if (token && hasDatabase()) {
    const db = getDb();
    const record = await db.query.verificationTokens.findFirst({
      where: and(
        eq(verificationTokens.tokenHash, hash(token)),
        isNull(verificationTokens.usedAt),
        gt(verificationTokens.expiresAt, new Date()),
      ),
    });

    if (record) {
      await db.update(users).set({ emailVerified: true, updatedAt: new Date() }).where(eq(users.id, record.userId));
      await db.update(verificationTokens).set({ usedAt: new Date() }).where(eq(verificationTokens.id, record.id));
      verified = true;
    }
  }

  return (
    <main className="auth-page">
      <Card className="auth-card verification-card">
        <Image src="/thido-mark.svg" width={72} height={72} alt="ThidoWCBracket" />
        {verified ? <CheckCircle2 className="verification-success" size={34} /> : <CircleAlert className="verification-error" size={34} />}
        <h1>{verified ? "Your bracket is official." : "This link is no longer valid."}</h1>
        <p>
          {verified
            ? "Your picks now count toward the global 2026 World Cup leaderboard."
            : "The confirmation link may have expired or already been used. Submit the bracket again for a fresh link."}
        </p>
        <Link className="button-link button-link-primary" href="/">Return to the bracket</Link>
      </Card>
    </main>
  );
}

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

type MatchProgressEmailProps = {
  username: string;
  fixture: string;
  result: string;
  correct: boolean;
  pointsEarned: number;
  totalPoints: number;
  rank: number;
  rankChange: number;
};

export default function MatchProgressEmail({
  username,
  fixture,
  result,
  correct,
  pointsEarned,
  totalPoints,
  rank,
  rankChange,
}: MatchProgressEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{correct ? `Nice pick, ${username}.` : "Your bracket update is in."} See your new rank.</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Text style={styles.eyebrow}>THIDOWCBRACKET · MATCH REPORT</Text>
          <Heading style={styles.heading}>{correct ? "That one landed." : "The bracket moves on."}</Heading>
          <Text style={styles.copy}>
            {fixture} finished <strong>{result}</strong>. Your pick was {correct ? "correct" : "not quite this time"}.
          </Text>
          <Section style={styles.statGrid}>
            <Section style={styles.stat}>
              <Text style={styles.label}>THIS MATCH</Text>
              <Text style={styles.value}>+{pointsEarned}</Text>
            </Section>
            <Section style={styles.stat}>
              <Text style={styles.label}>TOTAL POINTS</Text>
              <Text style={styles.value}>{totalPoints}</Text>
            </Section>
            <Section style={styles.stat}>
              <Text style={styles.label}>GLOBAL RANK</Text>
              <Text style={styles.value}>#{rank}</Text>
            </Section>
          </Section>
          <Text style={styles.rankLine}>
            {rankChange > 0 ? `You climbed ${rankChange} places.` : rankChange < 0 ? `You moved ${Math.abs(rankChange)} places.` : "Your rank held steady."}
          </Text>
          <Button href={process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"} style={styles.button}>
            Open my bracket
          </Button>
          <Hr style={styles.hr} />
          <Text style={styles.footer}>You can turn match emails off from your ThidoWCBracket profile.</Text>
        </Container>
      </Body>
    </Html>
  );
}

const styles = {
  body: { backgroundColor: "#071a14", color: "#f7f4ea", fontFamily: "Arial, sans-serif", padding: "32px 12px" },
  container: { backgroundColor: "#0e2a20", border: "1px solid #254438", borderRadius: "20px", maxWidth: "560px", padding: "38px" },
  eyebrow: { color: "#d9ff57", fontSize: "11px", fontWeight: "700", letterSpacing: "2px" },
  heading: { color: "#f7f4ea", fontSize: "34px", letterSpacing: "-1px", margin: "14px 0" },
  copy: { color: "#b5c3bc", fontSize: "15px", lineHeight: "24px" },
  statGrid: { margin: "28px 0 14px" },
  stat: { backgroundColor: "#123528", borderRadius: "12px", display: "inline-block", marginRight: "8px", padding: "15px", width: "27%" },
  label: { color: "#91a39a", fontSize: "8px", fontWeight: "700", letterSpacing: "1px", margin: "0 0 6px" },
  value: { color: "#d9ff57", fontSize: "23px", fontWeight: "800", margin: "0" },
  rankLine: { color: "#f7f4ea", fontSize: "13px", marginBottom: "24px" },
  button: { backgroundColor: "#d9ff57", borderRadius: "999px", color: "#071a14", display: "inline-block", fontSize: "13px", fontWeight: "700", padding: "13px 22px", textDecoration: "none" },
  hr: { borderColor: "#254438", margin: "32px 0 20px" },
  footer: { color: "#91a39a", fontSize: "10px", lineHeight: "16px" },
} as const;

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";

export default function VerifyBracketEmail({
  username,
  verificationUrl,
}: {
  username: string;
  verificationUrl: string;
}) {
  return (
    <Html>
      <Head />
      <Preview>One click and your 2026 World Cup picks are official.</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Text style={styles.eyebrow}>THIDOWCBRACKET · 2026 WORLD CUP</Text>
          <Heading style={styles.heading}>Confirm your bracket</Heading>
          <Text style={styles.copy}>
            Nice picks, {username}. Confirm this email address to make your bracket eligible for the global leaderboard.
          </Text>
          <Button href={verificationUrl} style={styles.button}>Confirm my bracket</Button>
          <Text style={styles.footer}>This link expires in 30 minutes. If you did not create this bracket, you can ignore this email.</Text>
        </Container>
      </Body>
    </Html>
  );
}

const styles = {
  body: { backgroundColor: "#071a14", color: "#f7f4ea", fontFamily: "Arial, sans-serif", padding: "32px 12px" },
  container: { backgroundColor: "#0e2a20", border: "1px solid #254438", borderRadius: "20px", maxWidth: "540px", padding: "38px" },
  eyebrow: { color: "#d9ff57", fontSize: "11px", fontWeight: "700", letterSpacing: "2px" },
  heading: { color: "#f7f4ea", fontSize: "34px", letterSpacing: "-1px", margin: "14px 0" },
  copy: { color: "#b5c3bc", fontSize: "15px", lineHeight: "24px", marginBottom: "28px" },
  button: { backgroundColor: "#d9ff57", borderRadius: "999px", color: "#071a14", display: "inline-block", fontSize: "13px", fontWeight: "700", padding: "14px 22px", textDecoration: "none" },
  footer: { color: "#91a39a", fontSize: "10px", lineHeight: "16px", marginTop: "28px" },
} as const;

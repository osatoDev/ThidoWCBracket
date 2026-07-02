"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, Clock3, LockKeyhole, MapPin, Save, Sparkles } from "lucide-react";
import { BracketEntryForm } from "@/components/bracket-entry-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BracketParticipant } from "@/lib/participant";
import {
  getTeam,
  roundOrder,
  roundPoints,
  tournamentMatches,
  type MatchSlot,
  type Team,
  type TournamentMatch,
} from "@/lib/tournament";

type Picks = Record<number, string>;

function resolveSlot(slot: MatchSlot, picks: Picks): Team | undefined {
  if (slot.kind === "team") return slot.team;
  const source = tournamentMatches.find((match) => match.id === slot.matchId);
  if (!source) return undefined;
  return getTeam(source.winner ?? picks[source.id]);
}

function formatKickoff(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function TeamRow({
  team,
  selected,
  winner,
  disabled,
  onSelect,
}: {
  team?: Team;
  selected: boolean;
  winner: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={cn(
        "team-row",
        selected && "team-row-selected",
        winner && "team-row-winner",
      )}
      disabled={disabled || !team}
      onClick={onSelect}
    >
      <span className="team-flag" aria-hidden="true">{team?.flag ?? "◌"}</span>
      <span className="team-name">{team?.name ?? "To be decided"}</span>
      {(selected || winner) && (
        <span className="team-check" aria-label={winner ? "Winner" : "Your pick"}>
          <Check size={13} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

function MatchCard({
  match,
  picks,
  onPick,
  now,
  canPick,
}: {
  match: TournamentMatch;
  picks: Picks;
  onPick: (match: TournamentMatch, code: string) => void;
  now: number;
  canPick: boolean;
}) {
  const home = resolveSlot(match.home, picks);
  const away = resolveSlot(match.away, picks);
  const kickoffPassed = now >= new Date(match.kickoff).getTime();
  const locked = match.status === "completed" || kickoffPassed;
  const selected = picks[match.id];
  const resultPending = locked && match.status !== "completed";

  return (
    <article className={cn("match-card", match.status === "completed" && "match-card-complete")}>
      <div className="match-meta">
        <span>M{match.id}</span>
        {match.status === "completed" ? (
          <span className="result-pill">FT {match.score ?? ""}</span>
        ) : resultPending ? (
          <span className="pending-pill"><Clock3 size={10} /> Result pending</span>
        ) : (
          <span>{formatKickoff(match.kickoff)}</span>
        )}
      </div>
      <div className="team-stack">
        <TeamRow
          team={home}
          selected={Boolean(home && selected === home.code)}
          winner={Boolean(home && match.winner === home.code)}
          disabled={locked || !canPick}
          onSelect={() => home && onPick(match, home.code)}
        />
        <TeamRow
          team={away}
          selected={Boolean(away && selected === away.code)}
          winner={Boolean(away && match.winner === away.code)}
          disabled={locked || !canPick}
          onSelect={() => away && onPick(match, away.code)}
        />
      </div>
      <div className="venue-row">
        {locked ? <LockKeyhole size={11} /> : <MapPin size={11} />}
        <span>{locked ? "Locked" : canPick ? match.venue : "Add your details to pick"}</span>
        {!locked && canPick && <span className="points-label">+{roundPoints[match.round]} pt{roundPoints[match.round] > 1 ? "s" : ""}</span>}
      </div>
    </article>
  );
}

export function BracketBoard({ now }: { now: string }) {
  const [picks, setPicks] = useState<Picks>({});
  const [participant, setParticipant] = useState<BracketParticipant | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "verification" | "saved" | "error">("idle");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [nowTimestamp, setNowTimestamp] = useState(() => new Date(now).getTime());

  useEffect(() => {
    const stored = window.localStorage.getItem("thido-picks");
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Picks;
        queueMicrotask(() => setPicks(parsed));
      } catch {
        window.localStorage.removeItem("thido-picks");
      }
    }

    const storedParticipant = window.localStorage.getItem("thido-participant");
    if (storedParticipant) {
      try {
        const parsed = JSON.parse(storedParticipant) as BracketParticipant;
        queueMicrotask(() => setParticipant(parsed));
      } catch {
        window.localStorage.removeItem("thido-participant");
      }
    }
  }, []);

  useEffect(() => {
    const refreshClock = () => setNowTimestamp(Date.now());
    queueMicrotask(refreshClock);
    const timer = window.setInterval(refreshClock, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const openMatches = useMemo(
    () => tournamentMatches.filter((match) => match.status !== "completed" && new Date(match.kickoff).getTime() > nowTimestamp),
    [nowTimestamp],
  );

  const handlePick = (match: TournamentMatch, code: string) => {
    setSaveState("idle");
    setPicks((current) => {
      const next: Picks = { ...current, [match.id]: code };
      let changed = true;

      while (changed) {
        changed = false;
        tournamentMatches.forEach((candidate) => {
          const candidatePick = next[candidate.id];
          if (!candidatePick) return;
          const validTeams = [resolveSlot(candidate.home, next)?.code, resolveSlot(candidate.away, next)?.code];
          if (!validTeams.includes(candidatePick)) {
            delete next[candidate.id];
            changed = true;
          }
        });
      }

      return next;
    });
  };

  const savePicks = async () => {
    if (!participant) return;
    window.localStorage.setItem("thido-picks", JSON.stringify(picks));
    setSaveState("saving");
    setSubmissionError("");

    const response = await fetch("/api/entries/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participant, picks }),
    });
    const payload = (await response.json()) as { delivery?: "email" | "demo"; error?: string };

    if (!response.ok) {
      setSubmissionError(payload.error ?? "We could not submit your bracket. Please try again.");
      setSaveState("error");
      return;
    }

    setConfirmationEmail(participant.email);
    setSaveState(payload.delivery === "email" ? "verification" : "saved");
  };

  function completeEntry(value: BracketParticipant) {
    window.localStorage.setItem("thido-participant", JSON.stringify(value));
    setParticipant(value);
  }

  function changeEntry() {
    window.localStorage.removeItem("thido-participant");
    setParticipant(null);
    setSaveState("idle");
    setConfirmationEmail("");
    setSubmissionError("");
  }

  const completedCount = tournamentMatches.filter((match) => match.status === "completed").length;
  const pickCount = Object.keys(picks).length;

  return (
    <section id="bracket" className="bracket-section" aria-labelledby="bracket-title">
      <div className="section-heading bracket-heading">
        <div>
          <Badge className="accent-badge"><Sparkles size={11} /> 2026 World Cup · Knockout stage</Badge>
          <h1 id="bracket-title">Make your 2026 World Cup picks</h1>
          <p>Choose the team that advances. Completed matches are locked; every other pick closes at kickoff.</p>
        </div>
        {participant && (
          <div className="bracket-actions">
            <div className="entry-identity">
              <span>{participant.username}</span>
              <button type="button" onClick={changeEntry}>Change</button>
            </div>
            <div className="pick-progress">
              <strong>{pickCount}</strong>
              <span>of {openMatches.length} available picks</span>
            </div>
            <Button onClick={savePicks} disabled={saveState === "saving" || pickCount === 0}>
              {saveState === "verification" || saveState === "saved" ? <Check size={16} /> : <Save size={16} />}
              {saveState === "saving"
                ? "Submitting…"
                : saveState === "verification"
                  ? "Check your email"
                  : saveState === "saved"
                    ? "Saved on this device"
                    : saveState === "error"
                      ? "Try submitting again"
                    : "Submit my bracket"}
            </Button>
          </div>
        )}
      </div>

      {!participant && <BracketEntryForm onComplete={completeEntry} />}

      {confirmationEmail && (
        <div className={cn("submission-notice", saveState === "verification" && "submission-notice-email")} role="status">
          <Check aria-hidden="true" size={16} />
          <span>
            {saveState === "verification"
              ? `We sent a confirmation link to ${confirmationEmail}. Your picks count once you verify it.`
              : "Your bracket is saved on this device. Email confirmation will be sent when the mail service is connected."}
          </span>
        </div>
      )}

      {submissionError && (
        <div className="submission-notice submission-notice-error" role="alert">
          <span>{submissionError}</span>
        </div>
      )}

      <div className="status-strip">
        <span><span className="status-dot status-dot-complete" /> {completedCount} results populated</span>
        <ChevronRight size={14} />
        <span><span className="status-dot status-dot-open" /> {openMatches.length} matches still open</span>
        <span className="timezone-note">Times shown in your timezone</span>
      </div>

      <div
        className={cn("bracket-scroll", !participant && "bracket-scroll-gated")}
        role="region"
        aria-label="World Cup knockout bracket"
        tabIndex={0}
      >
        <div className="bracket-grid">
          {roundOrder.map((round) => {
            const matches = tournamentMatches.filter((match) => match.round === round);
            return (
              <div className="round-column" key={round}>
                <div className="round-header">
                  <div>
                    <span>{round}</span>
                    <small>{matches.length} match{matches.length > 1 ? "es" : ""}</small>
                  </div>
                  <Badge>{roundPoints[round]}× pts</Badge>
                </div>
                <div className="round-matches">
                  {matches.map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      picks={picks}
                      onPick={handlePick}
                      now={nowTimestamp}
                      canPick={Boolean(participant)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

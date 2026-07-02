"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Mail, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { countries } from "@/lib/countries";
import type { BracketParticipant } from "@/lib/participant";

export function BracketEntryForm({
  onComplete,
}: {
  onComplete: (participant: BracketParticipant) => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("");

  function continueToContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStep(2);
  }

  function unlockBracket(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const country = countries.find(([code]) => code === countryCode);
    if (!country) return;
    onComplete({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      countryCode: country[0],
      countryName: country[1],
    });
  }

  return (
    <div className="entry-card">
      <div className="entry-card-copy">
        <span className="entry-step">Step {step} of 2</span>
        <h2>{step === 1 ? "What should we call you?" : `Nice to meet you, ${username}.`}</h2>
        <p>
          {step === 1
            ? "This is the name everyone will see on the leaderboard."
            : "We’ll use your email to save the bracket and confirm it when you submit."}
        </p>
      </div>

      {step === 1 ? (
        <form className="entry-form" onSubmit={continueToContact}>
          <div>
            <label htmlFor="entry-username">Leaderboard name</label>
            <div className="entry-input-wrap">
              <UserRound aria-hidden="true" size={17} />
              <input
                id="entry-username"
                autoComplete="nickname"
                autoFocus
                maxLength={20}
                minLength={3}
                pattern="[a-zA-Z0-9_]{3,20}"
                placeholder="e.g. AtlasLion"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>
          </div>
          <Button type="submit">
            Continue <ArrowRight aria-hidden="true" size={16} />
          </Button>
        </form>
      ) : (
        <form className="entry-form entry-form-contact" onSubmit={unlockBracket}>
          <div>
            <label htmlFor="entry-email">Email address</label>
            <div className="entry-input-wrap">
              <Mail aria-hidden="true" size={17} />
              <input
                id="entry-email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>
          <div>
            <label htmlFor="entry-country">Country</label>
            <select
              id="entry-country"
              required
              value={countryCode}
              onChange={(event) => setCountryCode(event.target.value)}
            >
              <option value="">Choose country</option>
              {countries.map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
          </div>
          <button className="entry-back" type="button" onClick={() => setStep(1)}>
            <ArrowLeft aria-hidden="true" size={14} /> Back
          </button>
          <Button type="submit">
            Open my bracket <ArrowRight aria-hidden="true" size={16} />
          </Button>
        </form>
      )}
    </div>
  );
}

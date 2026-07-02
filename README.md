# Thido World Cup Bracket

A mobile-friendly 2026 World Cup knockout bracket with progressive email entry, a global leaderboard, automatic result scoring, and post-match progress emails.

## Stack

- Next.js App Router, React, and TypeScript
- Email verification through Resend
- Neon Postgres with Drizzle ORM
- Resend with React Email
- Vercel deployment and a ten-minute result-sync cron

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

The interface works in demo mode without service credentials. Participant details and picks are kept in local storage. Add the variables from `.env.example` to activate persistence, result syncing, and email verification.

## Provision production services

1. Create a Vercel project and connect this repository.
2. Add Neon and Resend through the Vercel Marketplace.
3. Copy `.env.example` to `.env.local`, then pull or add the service variables.
4. Generate and apply the database migration:

   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

5. Verify the email-sending domain in Resend and set `EMAIL_FROM`.
6. Set `CRON_SECRET`, `FOOTBALL_DATA_API_URL`, and `FOOTBALL_DATA_API_KEY`.

## Results adapter contract

`FOOTBALL_DATA_API_URL` should return this normalized shape:

```json
{
  "matches": [
    {
      "id": 83,
      "round": "Round of 32",
      "homeCode": "POR",
      "awayCode": "CRO",
      "homeScore": 2,
      "awayScore": 1,
      "winnerCode": "POR",
      "status": "completed",
      "kickoff": "2026-07-02T23:00:00Z",
      "venue": "Toronto",
      "updatedAt": "2026-07-03T01:25:00Z"
    }
  ]
}
```

The cron route locks completed matches, scores each pick using round-weighted points, updates the leaderboard, and sends one idempotent progress email per user and match.

## Scoring

- Round of 32: 1 point
- Round of 16: 2 points
- Quarter-finals: 4 points
- Semi-finals: 8 points
- Final: 16 points

Completed matches are locked. New players can join at any time and score only from matches that have not kicked off.

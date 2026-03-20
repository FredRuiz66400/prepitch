# Prepitch

Prepitch is a minimal AI-powered sales training simulator.

The app lets a rep run a short objection-handling chat simulation against a skeptical buyer, then get immediate structured feedback and retry.

## Core flow

1. Dashboard (`/`)
2. Scenario selection (`/scenario`)
3. Live simulation chat (`/simulation`)
4. Feedback report (`/feedback`)

## Tech stack

- Next.js (App Router)
- React + TypeScript
- Route Handlers for API routes
- In-memory session store (no database)

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## LLM setup

Copy `.env.example` to `.env.local` and set:

- `OPENAI_API_KEY`
- optional `OPENAI_MODEL` (defaults to `gpt-4.1-mini`)

If no API key is set, the app still works with deterministic fallback logic for simulation and feedback.

## API routes

- `POST /api/session` - creates a new training session with first buyer message
- `POST /api/chat` - processes one user message and returns buyer response
- `POST /api/feedback` - returns score, strengths, mistakes, recommendation

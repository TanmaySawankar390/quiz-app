# CausalFunnel Quiz

A simple, responsive MCQ quiz application built with Next.js App Router. It fetches 15 questions from OpenTrivia, runs a 30-minute timer, and presents a collapsible report showing each question with the user’s answer and the correct answer. Data persists to Supabase when configured, with safe fallbacks to memory and localStorage.

## Overview
- 15-question quiz fetched from OpenTrivia with decoded HTML entities and shuffled choices.
- 30-minute countdown; auto-submit on expiry; manual submit with confirmation.
- Collapsible report: click a question to reveal “Your Answer” vs “Correct Answer”.
- Leaderboard sorted by score, then submitted timestamp.
- Micro-interactions: button ripple, subtle background texture, hover effects.
- Robust persistence:
  - Server: Supabase table quiz_sessions (service role only).
  - Fallbacks: in-memory store on server and localStorage on client to avoid “session not found”.

## Key Pages and Components
- Start page: [page.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/page.tsx)
- Quiz page: [page.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/quiz/%5Bid%5D/page.tsx)
- Report page: [page.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/report/%5Bid%5D/page.tsx)
- Leaderboard: [page.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/leaderboard/page.tsx)
- Layout and footer: [layout.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/layout.tsx) and [globals.css](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/globals.css)
- UI components:
  - Timer: [Timer.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/components/Timer.tsx)
  - Overview grid: [OverviewPanel.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/components/OverviewPanel.tsx)
  - Question card: [QuestionCard.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/components/QuestionCard.tsx)

## Data Flow and APIs
- Fetch questions: [opentdb.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/lib/opentdb.ts)
  - Tries https://opentdb.com/apLphp?amount=15
  - Falls back to https://opentdb.com/api.php?amount=15 on error
- Start session: [route.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/api/quiz/start/route.ts)
- Get session: [route.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/api/quiz/session/route.ts)
- Submit answers: [route.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/api/quiz/submit/route.ts)
- Leaderboard: [route.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/api/leaderboard/route.ts)
- Server store and Supabase client: [store.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/lib/store.ts), [supabaseServer.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/lib/supabaseServer.ts), [types.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/lib/types.ts)

## Setup
- Requirements: Node.js 18+ and npm.
- Install dependencies:

```bash
npm install
```

- Environment variables:
  - Copy .env.example to .env.local and fill values:
    - [".env.example"](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/.env.example)

```env
SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

- Scripts:

```bash
npm run dev       # start development server
npm run build     # build for production
npm run start     # start production build
npm run lint      # run ESLint
npm run typecheck # run TypeScript type checks
```

## Supabase Schema
- Table: quiz_sessions
  - id uuid primary key
  - email text not null
  - started_at timestamptz not null
  - submitted_at timestamptz
  - questions jsonb not null
  - answers jsonb
  - score int
  - duration_minutes int not null

```sql
create table if not exists public.quiz_sessions (
  id uuid primary key,
  email text not null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  questions jsonb not null,
  answers jsonb,
  score int,
  duration_minutes int not null default 30
);

alter table public.quiz_sessions enable row level security;

-- Indexes to improve leaderboard and lookups
create index if not exists quiz_sessions_submitted_at_idx
  on public.quiz_sessions (submitted_at);
create index if not exists quiz_sessions_score_idx
  on public.quiz_sessions (score desc, submitted_at asc);

-- If you plan to read/write from client-side, define policies.
-- This app uses the SERVICE ROLE key server-side only, which bypasses RLS.
```

## Usage Notes
- Start Quiz on Enter: email form submits via keyboard Enter.
- Navigation:
  - Brand in the navbar links back to the start page.
  - “Take a new test” is available on report and leaderboard pages.
- Clear selection: next to Prev/Next in the quiz action bar.
- Next button disables on the last question.
- Timer:
  - Auto-submits on expiry via onExpire handler.

## Assumptions
- Supabase configured with service role key; all data access is server-side.
- If Supabase is unset or unreachable:
  - Server writes to an in-memory store for the session lifetime.
  - Client uses localStorage for session and answers to avoid missing state after navigation.
- OpenTrivia endpoint may return 404 for apLphp; fallback is applied automatically.

## Challenges and Solutions
- OpenTrivia 404: added fallback to api.php and HTML entity decoding.
  - See [opentdb.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/lib/opentdb.ts)
- 500 on submit (“session not found”): included sessionSnapshot in request; server computes score and persists.
  - See [submit route](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/api/quiz/submit/route.ts)
- Action bar height fluctuations: anchored action bar at bottom of the card, added min-height.
  - See [quiz page](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/quiz/%5Bid%5D/page.tsx)
- Mobile footer responsiveness: flex-wrap, text sizing, word-break for links.
  - See [globals.css](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/globals.css) and [layout.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/layout.tsx)

## File Map (Selected)
- App Router pages:
  - Start: [page.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/page.tsx)
  - Quiz: [page.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/quiz/%5Bid%5D/page.tsx)
  - Report: [page.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/report/%5Bid%5D/page.tsx)
  - Leaderboard: [page.tsx](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/leaderboard/page.tsx)
- APIs:
  - Start: [route.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/api/quiz/start/route.ts)
  - Session: [route.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/api/quiz/session/route.ts)
  - Submit: [route.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/api/quiz/submit/route.ts)
  - Leaderboard: [route.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/app/api/leaderboard/route.ts)
- Libraries:
  - Trivia fetcher: [opentdb.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/lib/opentdb.ts)
  - Store: [store.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/lib/store.ts)
  - Supabase server client: [supabaseServer.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/lib/supabaseServer.ts)
  - Types: [types.ts](file:///c:/Users/PREADATOR/Desktop/Personal%20Projects/causalfunnel/lib/types.ts)


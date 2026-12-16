# VoiceFeed

**Listen. Understand. Improve.**  
AI customer feedback intelligence for small Indian businesses (cafés, salons, clinics).

## Core Loop
Import CSV or paste a review → Analyse with Gemini (server-side, PII stripped) → View insights with supporting reviews → Draft on-brand reply (`AI-assisted draft`) → Edit, approve, and copy to post manually.

## Tech Stack
- **Frontend:** Next.js App Router, TypeScript (strict), Tailwind CSS, Lucide, Recharts
- **Auth & Database:** Supabase Auth + Postgres with Row-Level Security (RLS)
- **AI:** Google Gemini API (`@google/genai`, server-side only, model configured via `GEMINI_MODEL`)
- **Validation & Testing:** Zod, Vitest

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your keys:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite
```

### 3. Run database migrations
Execute the SQL files in `supabase/migrations/` in order inside your Supabase SQL Editor:
1. `supabase/migrations/001_initial_schema.sql` (businesses, reviews, replies, reply_history, api_usage_logs + RLS)
2. `supabase/migrations/002_proof_tables.sql` (evaluation, break-tests, time trials + RLS)
3. `supabase/migrations/003_launch_leads.sql` (public waitlist leads with consent)

### 4. Run locally
```bash
npm run dev
```

## Verification Commands
```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Key Routes
- `/` — Landing page, pricing hypotheses, illustrative preview, and consent-backed sign-up form
- `/demo` — Isolated **Demo Dosa Café** workspace with 40 illustrative reviews and Reset button
- `/login`, `/signup`, `/reset-password`, `/onboarding` — Auth and business profile setup
- `/overview`, `/reviews`, `/insights`, `/settings` — Main 4-tab application
- `/privacy` — Privacy notice and DPDP / IT Rules / ASCI legal review checklist
- `/proof/evaluation`, `/proof/break-test`, `/proof/time-trial`, `/proof/cost` — Evaluation, break-tests, time trials, and token cost logs

## Deployment (Vercel)
1. Push the repository to GitHub/GitLab.
2. Import into Vercel and configure the environment variables from `.env.example`.
3. Deploy from Vercel after verifying Supabase migrations are applied.

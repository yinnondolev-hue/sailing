# Sailing Trivia App — Claude context

## Project
Mobile-first PWA (Next.js 14, Supabase, Prisma, Tailwind, Framer Motion). Free app monetized via Google AdSense + anonymized data sales.

## Tech stack
- **Monorepo**: Turborepo + pnpm workspaces
- **Frontend**: Next.js 14 App Router, Tailwind CSS, Framer Motion
- **DB**: Prisma ORM → Supabase PostgreSQL (free tier)
- **Auth**: Supabase Auth (email magic link)
- **Realtime**: Supabase Realtime (match mode)
- **Analytics**: PostHog (consent-gated)
- **Ads**: Google AdSense (consent-gated)

## Key commands
```bash
pnpm dev                              # start dev server (localhost:3000)
pnpm --filter @sailors-trivia/db db:push   # push schema changes to Supabase
pnpm --filter @sailors-trivia/db db:seed   # seed 26 starter questions
pnpm build                            # full monorepo build
```

## Workspace packages
- `packages/types` — shared TypeScript types
- `packages/game-engine` — scoring, rank, streak, seeded shuffle
- `packages/db` — Prisma client + schema + seed

## Active skills
- `/gsd` — execution-first mode, skip planning overhead
- `/code-review ultra` — full multi-agent security + quality review

## Design system
- Colors: navy-950 (bg), navy-900 (cards), gold-400 (#F5C842), ocean-500 (#0EA5E9)
- Fonts: Bebas Neue (display/headings), Inter (body)
- Motion: Framer Motion, 280ms slide transitions between questions

## Ranks & thresholds (correct answers)
| Rank | Threshold |
|---|---|
| Deckhand | 0 |
| Day Skipper | 100 |
| Coastal Skipper | 200 |
| Ocean Master | 300 |

## Scoring
Flat 1 point per correct answer. Speed bonus (match mode): +1 if answered within 10s.

## GDPR rules
- ConsentBanner must show before any analytics or ads fire
- Never sell raw PII — only anonymized aggregates
- Privacy policy and Terms pages live at /privacy and /terms

## Image sources (legal, free)
Wikimedia Commons (CC), NOAA Photo Library (public domain), Unsplash free tier, Pexels.
**Facebook images are NOT permitted** — ToS prohibits third-party use.

## What still needs manual setup
1. Create Supabase project at supabase.com (free tier)
2. Create storage bucket `question-images` (public read, authenticated write)
3. Fill in `apps/web/.env.local` using `.env.example` as template
4. Apply schema: `pnpm --filter @sailors-trivia/db db:push`
5. Seed questions: `pnpm --filter @sailors-trivia/db db:seed`
6. Apply for Google AdSense after app has live content

## Next features (v1.1+)
- Admin question panel (`/admin/questions`)
- AI question generation script (`packages/db/scripts/generate-questions.ts`)
- Image sourcing script (Wikimedia Commons API)
- Data reporting pipeline for anonymized aggregate sales

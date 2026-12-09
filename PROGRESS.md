# PROGRESS — Raynuc Learning frontend (Part 2 of 3)

_Last updated: 9 Dec 2026 (Part 2 run). Branch `claude/platform` → PR into `main`. Read this first in Part 3 (finish + integrate)._
Backend: [`ceoraynuc/backendatraynuc`](https://github.com/ceoraynuc/backendatraynuc) (Laravel API, see its `PROGRESS.md`).

Legend: ✅ done and exercised against the running API · 🚧 works but partly done / needs owner input · ⬜ not started

**Checks:** `npm run lint` ✅ · `npx tsc --noEmit` ✅ · `npm run build` ✅ (36 routes) · Playwright end-to-end run of the main flow against the real local API (Laravel + seeded SQLite) ✅ with 0 console errors.
**Media:** screenshots of every page at 1440×900 and 390×844 in [`media/screenshots/`](media/screenshots/), main-flow recording [`media/raynuc-main-flow.mp4`](media/raynuc-main-flow.mp4) (55 s). Not served by the site.

## Stack

Next.js 16.3 (App Router, Turbopack) · React 19.2 · TypeScript · Tailwind CSS 4 with design tokens (light/dark via `next-themes`) · Radix UI primitives in a small shadcn-style kit (`src/components/ui`) · `motion` for transitions · Recharts (dashboard) · KaTeX + react-markdown (math, notes) · TanStack Query (client data) · sonner (toasts). Fonts: Geist, Geist Mono, Instrument Serif (display).

- **One typed API client:** `src/lib/api/client.ts` (+ types in `types.ts`, mirrors `docs/openapi.yaml` and real responses). Server Components use `serverGet()` in `src/lib/api/server.ts`, which never throws (pages show an error state if the API is down, so builds don't fail).
- **Auth:** Sanctum **Bearer tokens** (`device_name: "web"`), stored in `localStorage` (`raynuc.token`), `AuthProvider` in `src/lib/auth.tsx`, client guard `RequireAuth`. 401 clears the token.
- **Env:** `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:8000/api/v1`), `NEXT_PUBLIC_SITE_URL` (SEO). See `.env.example`.
- **No mock API layer:** the backend ran fine in this session, so everything was built and tested against the real API. (The brief allowed a mock layer only if the backend couldn't run.)

## Pages

| Page | Route | Status | Notes |
|---|---|---|---|
| Home | `/` | ✅ | Live counts from `/stats` (652 MCQs today, never hard-coded), entry-test chips, a real sample question from the bank, features, how adaptive works, Raynuc teaser, plans, FAQ. |
| Entry tests catalog | `/tests` | ✅ | |
| Test detail | `/tests/[slug]` | ✅ | Pattern table, marking, confidence badge + sources, subjects → practice, mocks, aggregate formulas. |
| Practice picker | `/practice` | ✅ | Test → subject → topic (URL params `test`, `subject`, `topic`), count, difficulty, unseen only. |
| Practice / adaptive session | `/practice/session/[id]` | ✅ | Instant feedback, explanation (KaTeX), bookmark, report error, question dots, keyboard (1–4/A–D, ←/→), resume. |
| Adaptive test | `/adaptive` | ✅ | Daily allowance shown; 429 → upgrade prompt; "your weakest topics" list. |
| Mocks list / detail | `/mocks`, `/mocks/[slug]` | ✅ | Free/Pro, locked → Pro lock, best attempt. |
| Mock / event runner | `/exam/[id]` | ✅ | Server-synced countdown + auto-submit at 0, section tabs, palette (desktop column / mobile sheet), flag, clear, autosave with offline retry, submit dialog, leave warning. Raynuc locked. |
| Results + review | `/results/[id]` | ✅ | Score ring, accuracy, percentile (mock/event), section breakdown, review filters (all/wrong/skipped/flagged/correct), explanations, "Explain with Raynuc" per question. |
| Events | `/events`, `/events/[slug]` | ✅ / 🚧 | List, countdown, register, start when live, live leaderboard (15 s refresh). **Live window not exercised** — the only seeded event starts 16 Dec. |
| Library | `/library`, `/library/[slug]` | ✅ / 🚧 | Type tabs, filters, search, Markdown + KaTeX body, lecture embed, authenticated file download. **No seeded files/lectures/past papers**, so download and video embed are untested. Card excerpts come from raw descriptions (some LaTeX residue). |
| Flashcards | `/library/flashcards/[slug]` | ✅ | Flip, keyboard, shuffle, know/learning counts; Pro deck shows lock. |
| Aggregate calculator | `/aggregate-calculator` | ✅ | Formulas from DB, `?formula=` preselect, breakdown, source + confidence. |
| Raynuc AI | `/raynuc-ai` | ✅ | Explains behaviour, plan limits from `/plans`, live remaining count when logged in. |
| Pricing | `/pricing` | ✅ | Free + Pro Rs 399 from `/plans`, comparison, billing FAQs. |
| Dashboard | `/dashboard` | ✅ | Stats, score history + daily accuracy charts, subject accuracy, weak topics, Study next, today's limits, recent attempts, unverified-email banner. |
| Billing / upgrade | `/billing` (`?upgrade=pro`) | ✅ / 🚧 | Plan, usage, coupon quote, method choice, receipt upload (≤5 MB, preview), pending/approved/rejected history. **Payment accounts are not configured in the admin yet**, so the page shows "Payment accounts are being set up — contact us". Online checkout button appears only when the gateway is enabled. |
| Profile | `/profile` | ✅ | Details, target tests, avatar, password change, email status. |
| Bookmarks | `/bookmarks` | ✅ | |
| Auth | `/signup`, `/login`, `/verify-email`, `/forgot-password`, `/reset-password` | ✅ / 🚧 | Sign-up → verify (via the logged link) → payment tested. **Reset-password link not clicked end to end.** Google login ⬜ (not in backend). |
| About, Team, FAQs, Contact, Privacy, Terms | | ✅ | Original copy. Team lists only Rayyan + "contributors welcome" (no invented people). Privacy/Terms are a sensible first draft — have them reviewed. |
| SEO | | ✅ | Per-page metadata, Open Graph, `sitemap.xml`, `robots.txt`, noindex on account/exam pages. |

## Raynuc AI side panel (`src/components/raynuc/raynuc-panel.tsx`)

| Feature | Status | Notes |
|---|---|---|
| Floating launcher + slide-in panel (docked right on desktop, sheet on phone) | ✅ | Content shifts left on desktop so the question stays visible. |
| Knows the current question (number, subject, topic, selected answer, right/wrong) | ✅ | Sent as `question_id` + `attempt_id`; a separate thread per question. |
| "Explain with Raynuc" after a wrong answer | ✅ | In practice feedback and on the results review. |
| Step-by-step reply that **streams** in | 🚧 | The API returns the whole reply at once; the panel reveals it word by word. **True token streaming needs an SSE endpoint in the backend** (Part 3 option). |
| Disabled during live mocks/events until submission | ✅ | Locked panel in `/exam`; API also refuses (423). |
| Remaining daily AI questions per plan | ✅ | From `/ai/usage`, updated after every reply; 429 → upgrade link. |
| Real model | 🚧 | Local test used the backend's `fake` driver (replies are labelled "Demo reply"). Set `AI_DRIVER` + key in the backend `.env` for real explanations. |

## Known gaps / for Part 3

1. **Backend env fix needed for auth (important).** With the backend's default `SANCTUM_STATEFUL_DOMAINS=localhost:3000,…,raynuclearning.vercel.app`, every POST from the site fails with **419 CSRF** because Sanctum treats those hosts as cookie clients. The frontend uses Bearer tokens, so this must be **empty**. Fix pushed on backend branch `claude/frontend-token-auth` (`.env.example` only) — merge it and set the same on the server.
2. **Backend not deployed yet** → the Vercel preview has no API to talk to: public pages show "Can't reach the Raynuc API" states and sign-up won't work there. After deploying the API: set `NEXT_PUBLIC_API_URL` in Vercel, and add the Vercel preview pattern to `CORS_ALLOWED_ORIGIN_PATTERN` on the backend.
3. Reference sites (acemaxpakistan.com, openprep.com.pk) could not be fetched in this unattended run (same as Part 1); structure follows the brief's description. Nothing copied.
4. Not exercised: live event window, library file download / lecture embed / past papers (no content), reset-password link, payment approval → Pro state in the UI (needs an admin approval; the UI reads `plan.is_pro` from `/auth/me`).
5. Per-section timers: shown as "suggested minutes" when the pattern has them; the server only enforces the overall time (as in the backend).
6. Nice-to-haves: notifications when a payment is approved, PWA/offline practice, a richer "Study next" when the library has more items, plain-text excerpts for library cards from the API.

## Local development

```bash
# backend (ceoraynuc/backendatraynuc)
composer install && cp .env.example .env && php artisan key:generate
touch database/database.sqlite && php artisan migrate --seed
# make sure SANCTUM_STATEFUL_DOMAINS is empty (see gap 1), AI_DRIVER=fake for a demo
php artisan serve                       # http://localhost:8000

# frontend (this repo)
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1" > .env.local
npm run dev                             # http://localhost:3000
```

Verification and reset emails go to the backend's `storage/logs/laravel.log` while `MAIL_MAILER=log`.

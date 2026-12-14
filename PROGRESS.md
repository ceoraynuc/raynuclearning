# PROGRESS — Raynuc Learning frontend

_Last updated: 14 Dec 2026. Branch `claude/platform` → PR #1 into `main`._
Backend: [`ceoraynuc/backendatraynuc`](https://github.com/ceoraynuc/backendatraynuc) (Laravel API, see its `PROGRESS.md`).

Legend: ✅ done and exercised in a browser · 🚧 works but partly done / needs owner input · ⬜ not started

**Checks:** `npm run lint` ✅ · `npx tsc --noEmit` ✅ · `npm run build` ✅ (44 routes, built in demo mode as Vercel does) · Playwright run of the main flow in demo mode with 0 console errors ✅ (an earlier run of the v1 screens against the real Laravel API also passed).
**Media:** [`media/screenshots/`](media/screenshots/) (desktop 1440×900, mobile 390×844) and [`media/raynuc-main-flow.mp4`](media/raynuc-main-flow.mp4) (60 s). Not served by the site.

## What changed in the redesign (v2)

The owner called v1 "third class". v2 is a rebuild of the visual layer and app structure:

- **Brand:** new Raynuc mark (a nucleus in an open orbit, electron in the gap; `src/components/site/logo.tsx`, `src/app/icon.svg`, `src/app/apple-icon.png`, `public/raynuc-mark.png`), Nucleus cobalt `#2251ff` as the one brand colour, a cobalt→violet blend reserved for Raynuc AI, Bricolage Grotesque for display, Geist for UI. Rules in [`DESIGN.md`](DESIGN.md).
- **App shell** (`src/components/app/app-shell.tsx`): logged-in pages live in a sidebar app (Home, Practice, Grand tests, Events, Raynuc / Study: Topic mastery, Formula sheets, Library, Study plan, Progress, Test history, Bookmarks, Merit calculator), today's usage meters (practice questions, adaptive tests, Raynuc questions), Go Pro, account menu with appearance toggle. Collapsible on desktop; bottom tab bar on phones.
- **Route groups:** `(site)` marketing with top nav, `(app)` the shell, `(focus)` exam and sprint runners with no chrome, `(auth)` split-screen sign in/up.
- **Features added** (ideas from the owner's AceMax recording; Raynuc's own design, no copied text or assets): timed sprints with a real easy/medium/hard mix, grand tests as paper cards with section bars, past-event replay, topic mastery, formula sheets, a 7-day study plan, a progress page, test history, a merit calculator inside the app, a full-page Raynuc chat with saved conversations, dashboard live-event countdown + streak week.

## Demo mode (try every feature without a backend)

When `NEXT_PUBLIC_API_URL` is **not** set (or `NEXT_PUBLIC_API_MODE=demo`), the whole site runs against an in-browser copy of the API: `src/lib/api/demo/engine.ts` + `data.json` (92 KB gzipped, loaded only in demo mode).

- Content is the platform's **real seeded bank** exported from the backend: 652 MCQs with answers and explanations, 11 entry tests with patterns, 23 papers, library items, flashcards, merit formulas, plans and FAQs.
- **Demo logins** (one tap on the login page): `student@raynuc.demo` / `demo1234` (Free) and `pro@raynuc.demo` / `demo1234` (Pro). Both come with ~10 days of sample practice and one submitted grand test so the dashboard, progress and study plan have something to show. New sign-ups work too.
- Same endpoints and response shapes as the Laravel API, including scoring with negative marking, plan limits (429), Pro locks (402), exam integrity (no answers before submit; Raynuc locked → 423), analytics, events (one live, one upcoming, one past with replay), bookmarks, payments.
- Raynuc in demo mode is **not** an AI: replies are built from the question's stored explanation and say so. Hints never reveal the answer before you try.
- Billing: submitting a receipt creates a pending payment; an **"Approve as admin (demo)"** button flips it to approved and switches the account to Pro for 30 days, so the whole upgrade flow can be seen.
- A dark "Demo mode" bar sits on top of every page with a **Reset** link that wipes the browser's demo data. Nothing is sent to a server.
- Switching to real data: set `NEXT_PUBLIC_API_URL` in Vercel (and redeploy). `NEXT_PUBLIC_API_MODE=live` forces the real API even without a URL.

## Pages

| Page | Route | Status | Notes |
|---|---|---|---|
| Home | `/` | ✅ | Live counts, a real bank question in the hero with a Raynuc hint bubble, bento of features, adaptive steps, Raynuc panel, plans, FAQ. |
| Entry tests / detail | `/tests`, `/tests/[slug]` | ✅ | Pattern bars, marking, confidence + sources, papers, formulas. |
| Pricing, Raynuc AI, Merit calculator (public), About, Team, FAQs, Contact, Privacy, Terms | | ✅ | Team lists only Rayyan + contributors welcome. Privacy/Terms are a first draft. |
| Auth: sign up, log in, verify email, forgot/reset | `(auth)` | ✅ / 🚧 | Reset link not clicked end to end with real email. |
| Home (app) | `/dashboard` | ✅ | Greeting, live/next event countdown, start-here/continue tile, streak week, stats, charts, weak topics, study next. |
| Practice | `/practice` | ✅ | By university / by subject, topic chips, session setup, quick links to sprint/adaptive/grand tests. |
| Practice session | `/practice/session/[id]` | ✅ | Instant feedback, explanation, bookmark, report error, Raynuc side panel. |
| Timed sprint | `/sprint`, `/sprint/[id]` | ✅ | Presets 10/20/30 Q, real difficulty mix, no feedback until submit, answers survive reload. |
| Adaptive test | `/adaptive` | ✅ | |
| Grand tests | `/mocks`, `/mocks/[slug]` | ✅ | Segmented by test, paper cards with section bars, Pro locks. |
| Exam runner + results | `/exam/[id]`, `/results/[id]` | ✅ | Server-synced timer, sections, palette, flags, autosave; results with percentile, section bars, review, Explain with Raynuc. |
| Events | `/events`, `/events/[slug]` | ✅ | Live / upcoming / past, register, start, live leaderboard, past-paper replay (`replay_mock`, added to the backend on branch `claude/frontend-token-auth`). |
| Topic mastery | `/topics` | ✅ | Subject rail, mastery per topic, Practise / Sprint per topic. |
| Formula sheets | `/formula-sheets` | ✅ | Numbered chapter rows, formula meter, rendered math, Pro lock. |
| Study plan | `/study-plan` | ✅ | 7 days built in the browser from study-next + topic stats. Not saved server-side. |
| Progress | `/progress` | ✅ | Score history, daily accuracy, volume, time per question, subject accuracy, mastery bands. |
| Test history | `/history` | ✅ | Filter by type, pagination, resume or review. |
| Raynuc chat | `/raynuc` | ✅ / 🚧 | Suggestions by subject, usage, saved chats **on this device only** (localStorage). |
| Library, flashcards, bookmarks, billing, profile | | ✅ | Billing upgrade with receipt upload and status. |

## Known gaps / next

1. **Backend env (important for real mode):** `SANCTUM_STATEFUL_DOMAINS` must be empty or every POST from the site fails with 419. Fixed in `.env.example` on backend branch `claude/frontend-token-auth` (with `replay_mock` and a test); merge it and set the same on the server.
2. **Backend not deployed** — until it is, the Vercel preview runs in demo mode. After deploying: set `NEXT_PUBLIC_API_URL`, add the preview origin to the backend's CORS settings.
3. Raynuc replies are revealed word by word on the client; true token streaming needs an SSE endpoint in the backend. Raynuc chats and the study plan are stored per device; server storage would need new endpoints.
4. Reference sites couldn't be fetched by the agent; the owner's screen recording of AceMax was used for feature ideas only.
5. Not exercised against the real API since the redesign: the new pages use the same endpoints as before, but a run against Laravel after deployment is still worth doing.

## Local development

```bash
# real API (ceoraynuc/backendatraynuc running on :8000)
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1" > .env.local
npm install && npm run dev

# demo mode (no backend)
NEXT_PUBLIC_API_MODE=demo npm run dev
```

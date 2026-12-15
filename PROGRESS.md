# PROGRESS — Raynuc Learning frontend

_Last updated: 15 Dec 2026. Branch `claude/platform` → PR #1 into `main` (not merged; Vercel deploys `main`)._
Backend: [`ceoraynuc/backendatraynuc`](https://github.com/ceoraynuc/backendatraynuc) (Laravel API, see its `PROGRESS.md`). Snapshots of earlier versions: branches `claude/platform-v2-snapshot`, `claude/platform-v3-snapshot`.

Legend: ✅ done and exercised in a browser · 🚧 works but partly done / needs owner input · ⬜ not started

**Checks (15 Dec):** `npm run lint` ✅ · `npx tsc --noEmit` ✅ · `NEXT_PUBLIC_API_MODE=demo npm run build` ✅ · Playwright run of the **full main flow in demo mode at 1440×900 and 390×844 with 0 console errors** ✅: home → demo login → onboarding → Today → add 3 time blocks (4–5 PM Physics practice with notes, 5–5:15 break, 5:15–6 Chemistry revision) → edit one and repeat it on weekdays → mark one done → week view → add 2 habits and check one in (streak shows) → start practice from the study block → wrong answer → Explain with Raynuc → timed sprint → grand test → results → progress → billing upgrade with receipt → "Approve as admin (demo)". Backend: `php artisan test` 61 tests ✅, CI green on `main` (48fe0c6).
**Media:** [`media/screenshots/desktop`](media/screenshots/desktop) and [`media/screenshots/mobile`](media/screenshots/mobile) (26 screens each in the Sage design, incl. planner day/week, block editor, habits; phones show the app-style tab bar) and [`media/video/raynuc-main-flow.mp4`](media/video/raynuc-main-flow.mp4) (55 s, real capture of the flow above). Not served by the site.

## What changed in v3 (design reset, 14–15 Dec)

The owner reviewed v2 and said the UI, theme and flow were bad. v3 resets all three; the audit and the reasons are in [`DESIGN.md`](DESIGN.md).

- **Flow:** 13 sidebar items → **six places**: Today, Practice, Tests, Plan, Raynuc, You (sub-pages as section tabs). First-run **onboarding** at `/welcome` (target tests → test date → optional first plan → optional habits), saved to the profile (`test_date`, `onboarded_at`). **Today** has one primary action (the next study block in your plan, or your weakest topic) and reaches the first question in two taps.
- **Theme:** bright airy page, navy ink, cobalt actions with a pressable lip, sunflower only for streaks/rewards, Figtree type (replacing tight Bricolage), light demo strip instead of a black bar, usage meters moved from the sidebar into the account menu.
- **Exercise screen:** Khan-style one question at a time, progress strip, bottom Check/Next bar that turns green or red, friendly feedback, hints, "How to solve it", Explain with Raynuc on wrong answers, keys 1–4 / A–D + Enter.
- **Landing:** real screenshots of Today, the planner and the exercise screen captured from demo mode, live counts from the API.
- **New: day planner + habits** (frontend, demo mode and Laravel backend, contract in [`docs/planner-api.md`](docs/planner-api.md)).

## Day planner + habits

| Feature | Status | Notes |
|---|---|---|
| Day view | ✅ | Hour timeline, red now line, current block ringed "Now", overlap warning, click an empty hour to add, planned vs done hours (breaks not counted). |
| Add / edit blocks | ✅ | Start → end, title, type (study, practice, test, revision, break, class, prayer, other), subject + topic from the real catalogue, notes, colour, repeat (once, daily, weekdays, chosen days, until), reminder. |
| Move / resize / duplicate / delete | ✅ | Drag and resize on desktop; earlier/later/shorter/longer/next-day buttons on phones; delete one day or every day of a repeating block. |
| Copy yesterday | ✅ | Copies the one-off blocks of the previous day. |
| Done / skipped | ✅ | Per day, per occurrence. |
| Start practice from a block | ✅ | Study/practice/revision blocks with a subject or topic start a 10-question set in one tap. |
| Week view | ✅ | 7-day grid with planned vs done per day. |
| Reminders | 🚧 | In-app toast, or a browser notification when permission is given, while Raynuc is open in a tab. No push service, so nothing fires when every tab is closed. |
| Habits | ✅ | Daily / chosen days / X times a week, target count + unit, time of day; one-tap check-in from Today and the planner; current and best streak, 15-week heatmap, gentle messages; edit, pause, archive, delete. |
| Demo mode | ✅ | `src/lib/api/demo/planner.ts`, same rules as Laravel. The Pro demo account comes with a sample week and habit history; the Free account starts empty. |
| Backend | ✅ | Migrations, models, ownership scoping (404 for other students' rows), REST under `/api/v1/planner/*` and `/api/v1/habits/*`, 23 feature tests, OpenAPI. |

## Pages (v3)

| Page | Route | Status | Notes |
|---|---|---|---|
| Landing | `/` | ✅ | Hero with a real bank question, real app screenshots, live counts. |
| Auth + demo logins | `/login`, `/signup`, … | ✅ / 🚧 | Reset link not clicked end to end with real email. |
| Onboarding | `/welcome` | ✅ | Skippable. |
| Today | `/dashboard` | ✅ | Next action, today's plan, habits, test countdown, streak, live event. |
| Plan: day, week, habits, suggested | `/plan`, `/plan/week`, `/plan/habits`, `/study-plan` | ✅ | |
| Practice: by topic, sprint, adaptive, formula sheets, library | `/practice`, `/sprint`, `/adaptive`, `/formula-sheets`, `/library` | ✅ | |
| Exercise | `/practice/session/[id]` | ✅ | |
| Sprint and grand test runners, results | `/sprint/[id]`, `/exam/[id]`, `/results/[id]` | ✅ | Restyled with the new tokens; layouts kept (they tested well). |
| Tests: grand tests, events, merit calculator | `/mocks`, `/events`, `/merit-calculator` | ✅ | |
| Raynuc chat + side panel | `/raynuc` | ✅ / 🚧 | Saved chats are per device. Demo replies come from stored explanations (not an AI) and say so. |
| You: overview, progress, topic mastery, history, bookmarks, billing, profile | `/you`, … | ✅ | |
| Marketing pages (pricing, Raynuc AI, about, team, FAQs, contact, privacy, terms, entry tests) | | ✅ | Restyled through the shared tokens; layouts unchanged. |

## Known gaps / next

1. **Backend not deployed** — the Vercel preview runs in demo mode until `NEXT_PUBLIC_API_URL` is set. After deploying: allow the preview origin in CORS, keep `SANCTUM_STATEFUL_DOMAINS` empty (Bearer tokens), and merge backend branch `claude/frontend-token-auth` (`replay_mock` for past events).
2. Planner reminders only fire while a tab is open (needs a service worker + push to go further).
3. Raynuc chats and the suggested study plan are stored per device.
4. Marketing sub-pages and the sprint/exam runners got the new tokens but not a new layout.
5. Not run against the live Laravel API since v3 (demo engine mirrors the same contract, and backend tests cover the planner endpoints).

## Demo mode (try every feature without a backend)

When `NEXT_PUBLIC_API_URL` is **not** set (or `NEXT_PUBLIC_API_MODE=demo`), the whole site runs against an in-browser copy of the API: `src/lib/api/demo/engine.ts` + `data.json` (92 KB gzipped, loaded only in demo mode).

- Content is the platform's **real seeded bank** exported from the backend: 652 MCQs with answers and explanations, 11 entry tests with patterns, 23 papers, library items, flashcards, merit formulas, plans and FAQs.
- **Demo logins** (one tap on the login page): `student@raynuc.demo` / `demo1234` (Free) and `pro@raynuc.demo` / `demo1234` (Pro). Both come with ~10 days of sample practice and one submitted grand test so the dashboard, progress and study plan have something to show. New sign-ups work too.
- Same endpoints and response shapes as the Laravel API, including scoring with negative marking, plan limits (429), Pro locks (402), exam integrity (no answers before submit; Raynuc locked → 423), analytics, events (one live, one upcoming, one past with replay), bookmarks, payments.
- Raynuc in demo mode is **not** an AI: replies are built from the question's stored explanation and say so. Hints never reveal the answer before you try.
- Billing: submitting a receipt creates a pending payment; an **"Approve as admin (demo)"** button flips it to approved and switches the account to Pro for 30 days, so the whole upgrade flow can be seen.
- A dark "Demo mode" bar sits on top of every page with a **Reset** link that wipes the browser's demo data. Nothing is sent to a server.
- Switching to real data: set `NEXT_PUBLIC_API_URL` in Vercel (and redeploy). `NEXT_PUBLIC_API_MODE=live` forces the real API even without a URL.

## Loop log (plan → execute → test → re-plan)

1. **14 Dec, 21:00 UTC:** audit of v2 (screens at both sizes, findings in DESIGN.md). Planner/habits API contract written; Laravel backend built and pushed (61 tests, CI green).
2. **15 Dec, 01:37 / 08:48 UTC (check-up runs):** planner + habits UI and demo engine, six-place navigation, onboarding, Today, bright tokens, Khan-style exercise screen, landing with real screens.
3. **15 Dec, 09:10 UTC:** reviewed every page at both sizes. Fixed: tight display type (→ Figtree), heavy black demo bar, usage meters crowding the sidebar, onboarding test date only on the device (→ profile API), empty planner on the Pro demo (→ sample week + habit history), no keyboard answer keys. Full Playwright flow at both sizes: first runs failed only on script selectors (radio options, two-step sprint start); final runs pass with 0 console errors. Lint, types and the demo build pass.

## Local development

```bash
# real API (ceoraynuc/backendatraynuc running on :8000)
echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1" > .env.local
npm install && npm run dev

# demo mode (no backend)
NEXT_PUBLIC_API_MODE=demo npm run dev
```

# Raynuc Learning — web app

AI-powered preparation for Pakistani university entry tests (NUST NET, FAST, NED, GIKI, UET ECAT, IBA, LUMS, PIEAS, COMSATS, Air, MDCAT): topic-wise practice with instant feedback, adaptive tests weighted toward weak topics, university-pattern mocks, events with live leaderboards, a study library, an aggregate calculator and **Raynuc**, the AI study partner that explains questions step by step.

This repo is the student-facing Next.js site. The API and admin panel live in [`ceoraynuc/backendatraynuc`](https://github.com/ceoraynuc/backendatraynuc).

- **Status:** [`PROGRESS.md`](PROGRESS.md) — what works, what's left
- **Screens:** [`media/screenshots/`](media/screenshots/) (desktop + mobile) and [`media/video/raynuc-main-flow.mp4`](media/video/raynuc-main-flow.mp4)

<p>
  <img src="media/screenshots/desktop/03-today.png" alt="Today on desktop" width="58%">
  <img src="media/screenshots/mobile/03-today.png" alt="Today on a phone" width="19%">
  <img src="media/screenshots/mobile/20-exercise.png" alt="A practice question on a phone" width="19%">
</p>

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Radix UI · motion · Recharts · KaTeX · TanStack Query. Design system in [`DESIGN.md`](DESIGN.md), with light and dark themes.

## Demo mode

With no `NEXT_PUBLIC_API_URL` set (for example a Vercel preview before the API is deployed), the site runs on an in-browser copy of the API built from the real seeded question bank. Log in with **student@raynuc.demo** or **pro@raynuc.demo**, password **demo1234** (one-tap buttons on the login page). Everything stays in the browser; a "Demo mode" bar with a Reset link is shown on every page. Details in [`PROGRESS.md`](PROGRESS.md).

## Run locally

1. Start the backend (see its README): `php artisan serve` on `http://localhost:8000`, with `SANCTUM_STATEFUL_DOMAINS` left empty (this site uses Bearer tokens).
2. Then:

```bash
npm install
cp .env.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
npm run dev                     # http://localhost:3000
```

Checks: `npm run lint`, `npx tsc --noEmit`, `npm run build`.

## Deploy (Vercel)

Set `NEXT_PUBLIC_API_URL` (the deployed API, ending in `/api/v1`) and `NEXT_PUBLIC_SITE_URL` in the Vercel project, and allow the site's origin in the backend's `CORS_ALLOWED_ORIGINS` / `CORS_ALLOWED_ORIGIN_PATTERN`. `main` deploys to production.

## Contact

devrayyan1@gmail.com

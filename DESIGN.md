# Raynuc design system (v3, "bright study room")

Raynuc is for 16–19-year-olds in Pakistan preparing for university entry tests, mostly on phones, often late at night. v3 is a full design reset after the owner's review of v2 (14 Dec): *"the ui is so bad the theme is so bad the flow of the website is so bad."*

Direction: learn from the **look and flow** of Khan Academy (bright, friendly, encouraging, clear progress, one obvious next step), without copying its logos, illustrations, mascots, text, content or exact colours. Raynuc keeps its own name, orbit mark and palette. Features come from the owner's AceMax notes; none of AceMax's or OpenPrep's text, questions, images or styling is used.

Note: khanacademy.org renders only with JavaScript, so the agent's fetch returned an empty page. The Khan patterns below are from general product knowledge (course/unit mastery, "up next" card, one-question exercise with a Check bar), not from a copied page.

## 1. Audit of v2 (14–15 Dec, demo mode, 1440×900 and 390×844)

Screens were captured from every main page before the reset. What made v2 feel bad:

**Flow**
- **13 sidebar items** in two groups (Home, Practice, Grand tests, Events, Raynuc / Topic mastery, Formula sheets, Library, Study plan, Progress, Test history, Bookmarks, Merit calculator) plus a usage box. Practice, sprint, adaptive and topics were four doors into the same thing; Progress, History and Topic mastery overlapped.
- **No first run.** A new account landed on a dashboard full of charts and zeros, with no question about which test or when.
- **No single next step.** The dashboard had two header buttons (Adaptive test, Timed sprint), a "warm-up" card with two more, a live-event card and "Study next" with four "Practise 10" buttons: seven competing primary actions.
- **Practice took 4+ taps:** Practice → pick university → pick subject → pick topic → count → Start. The practice page put the session setup at the very bottom of a long grid on phones.
- **Empty states** were blank charts ("0%", a single dot on a line chart).

**Theme and UI**
- Near-black + cobalt with a heavy black demo bar and a dark navy countdown panel: serious and cold, not encouraging.
- **Bricolage Grotesque at −0.035em tracking** for every title: dense, condensed, read as "AI template".
- **Too many identical white cards** of equal weight (8 on the dashboard), so nothing led the eye.
- Weak hierarchy: 13–15 px grey labels everywhere, 4 different card paddings, mixed radii (10/14/16/20 px).
- Progress felt like analytics (bar charts, percentages), not like progress (no streak reward, no mastery levels, no "done!").

## 2. The new flow

```
Landing ─► Sign up / Demo login ─► Welcome (tests → test date → optional first plan → optional habits) ─► Today
Today: ONE primary action ("Start studying" / next block in your plan) + today's blocks + habits + streak
```

- **Six places, no more:** **Today**, **Practice** (by topic · timed sprint · adaptive · formula sheets · library), **Tests** (grand tests · events · merit calculator), **Plan** (day · week · habits · suggested plan), **Raynuc**, **You** (overview · progress · topic mastery · history · bookmarks · billing · profile). Every old page is still one or two taps away.
- **Desktop:** a short sidebar with the six places; the current place opens its sub-pages underneath. **Phones:** a bottom tab bar with the six places, and the sub-pages as a row of pill tabs under the title.
- **Today** shows the next thing to do: the next study block in the student's plan if there is one ("Next in your plan at 4:00 PM — Physics practice — Start studying"), otherwise their weakest topic. One tap starts a 10-question set; *two taps from Today to the first question*.
- **Exercise screen** (Khan-style): one question, a progress strip of the whole set, a bottom bar with **Check** (then **Next**), green/red feedback with a friendly line, "How to solve it" explanation, a hint button, and **Explain with Raynuc** on every wrong answer.
- **First run** (`/welcome`): pick target tests, set a test date (Today counts down to it), optionally add a starter plan for today and 1–3 habits. Saved to the profile (`target_universities`, `test_date`, `onboarded_at`).

## 3. Tokens (`src/app/globals.css`)

| Token | Light | Use |
|---|---|---|
| `bg` | `#f6f7fb` airy cool white | page |
| `surface` / `surface-2` / `surface-3` | white / `#f0f2f8` / `#e3e7f0` | cards, wells, tracks |
| `fg` / `muted` / `subtle` | `#141a2e` navy ink / `#535b72` / `#7e869a` | text (all ≥ 4.5:1 on white except `subtle`, used only for non-essential hints) |
| `brand` (Nucleus cobalt) | `#2251ff`, with a darker `brand-press` lip | primary actions, focus, progress, links |
| `reward` (sunflower) | `#ffb21f` / soft `#fff4d6` | streaks, celebrations, Go Pro, the demo strip. Nothing else. |
| `panel` | `#18236b` deep cobalt | the one dark feature panel (live events, countdowns) |
| `ai` (Raynuc violet) | `#7b4dff` | only in the Raynuc blend (`bg-raynuc`, `text-raynuc`) |
| `success` / `danger` / `warn` | green / red / amber | right, wrong, warning only |
| `pl-*` | blue, green, orange, pink, purple, teal, yellow, gray (fill / edge / ink) | planner blocks and habits; every ink colour is ≥ 4.5:1 on its own fill |

Dark mode redefines every token (navy-black `#0b0e17` page, lifted cobalt `#4d74ff`). Never hard-code colours.

## 4. Type

- **Figtree** for everything (400–800). Friendly, open, rounded terminals, very readable at 13–15 px on cheap Android screens.
- Display (`.display`): Figtree ExtraBold, −0.022em, 1.1 line height. Page titles 28–40 px, big numbers (timers, scores, streaks) with `tabular-nums`.
- Body 15 px; labels 13–14 px semibold; captions 12 px.

## 5. Components (`src/components/ui`)

- **Button:** flat, 8–16 px radius, one solid fill or one 1 px border, no lips and no gradients; hover and press only change colour. Variants: `primary`, `secondary`, `soft`, `ghost`, `ink`, `raynuc` (AI only), `danger`, `link`.
- **Card:** 20 px radius, white with a 1 px border; `raised` for the one focal tile per view.
- **Option** (exercise answers): full-width rows with a lettered key, 1 px border; selected = cobalt, right = green with a tick, wrong = red with a cross.
- **Bottom check bar:** neutral while answering, turns green or red with the result and the next action.
- **Section tabs / segmented controls:** pill rows.
- **Planner:** hour timeline (64 px per hour), blocks coloured by type with a 4 px edge, a red **now** line, the current block ringed and badged "Now"; week grid; habit cards with a check-in button, streak chip, best streak and a 15-week heatmap.

## 6. Don'ts (these made earlier versions look generic)

- No uppercase tracked eyebrows, no monospace labels, no `A · B · C` middle-dot meta strings, no `→` glued to text.
- No cream + terracotta, no near-black + acid accent, no gradients anywhere, including Raynuc (flat brand fill), no emoji in the UI (lucide icons instead).
- Don't chop a page into equal cards. One focal tile, then lists.
- No shaming copy. Missed a day → "Fresh start today."
- Never invent numbers, testimonials, students, results or team members. Demo content stays labelled as demo.

## 7. Motion and accessibility

- One purposeful moment per screen (check-in pop, answer feedback, panel slide). `prefers-reduced-motion` turns all animation off.
- Visible 2 px cobalt focus ring on everything; all actions reachable by keyboard (exercise: 1–4 / A–D to choose, Enter to check); planner blocks are buttons with full spoken labels ("Physics practice, 4:00 PM to 5:00 PM, Practice, happening now"); drag on desktop always has button equivalents (earlier/later, shorter/longer).
- Tap targets ≥ 40 px on phones; no horizontal page scroll at 390 px.

## Sizing and fitting (Dec 2026)

- All type is in rem (`text-[0.875rem]`, not `text-[14px]`) so it follows the root size. The root is 100 %, 106.25 % on large screens (≥1600×900) and 93.75 % on short laptops (≤760 px tall).
- The landing hero, login and signup each fit one screen without scrolling; the hero heading scales with viewport height.
- Dropdowns use the styled `Select` (Radix) everywhere; `NativeSelect` is an alias of it.
- University logos come from the admin panel (`logo_url`); until one is uploaded the tile shows the short name.

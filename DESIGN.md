# Raynuc design system

Raynuc is a study tool for 16–19-year-olds in Pakistan preparing for university entry tests, used mostly on phones and laptops, often late at night. It should feel like a calm, precise, premium native app: closer to Apple's own apps than to a coaching-centre website. Its look is its own. Other prep sites can inform features and flows, never styling.

## Tokens (see `src/app/globals.css`)

| Token | Light | Use |
|---|---|---|
| `bg` | `#f4f5f7` cool paper | page background |
| `surface` / `surface-2` / `surface-3` | white / `#eef0f3` / `#e4e7ec` | cards, wells, tracks |
| `fg` / `muted` / `subtle` | `#101318` / `#5a6170` / `#8a909c` | text |
| `brand` (Nucleus cobalt) | `#2251ff` | primary actions, focus, progress, links |
| `ai` (Raynuc violet) | `#7b4dff` | only in the Raynuc blend (`bg-raynuc`, `text-raynuc`) |
| `success` / `danger` / `warn` | green / red / amber | right, wrong, warning only |

Dark mode has its own values for every token. Never hard-code colours except inside `Card variant="ink"`, the one dark feature panel.

## Type

- **Bricolage Grotesque** (`.display` class), bold, tight tracking: page titles, big numbers (timers, scores, counts), hero lines. This is the brand's voice; use it for *display only*.
- **Geist**: all UI text. Body 15px; labels 13px medium; captions 12px.
- Numbers that change (timers, scores) use `tabular-nums`.

## Don'ts (these made v1 look generic)

- No uppercase tracked "eyebrow" labels, no monospace for labels, no `01 / 02` numbering unless it's a real sequence.
- No `A · B · C` meta strings joined by middle dots; use separate muted spans with gaps, or a small inline list.
- No `→` glued to link text. Lucide `ArrowRight`/`ChevronRight` icons on buttons only where they mean "go".
- No serif italics, no grid-paper backgrounds, no decorative gradients. The Raynuc blend is for the AI and the Pro badge.
- Don't chop everything into identical cards. Use hierarchy: one `raised` or `ink` focal tile per view, the rest `default`/`muted`, and plain lists where a list is the content.

## Components (`src/components/ui`)

- `Button` variants: `primary` (cobalt), `secondary` (white with hairline ring), `soft` (cobalt tint), `ghost`, `ink`, `raynuc` (AI actions only), `danger`, `link`. Sizes `sm|md|lg|xl|icon|icon-sm`. Corners 10–16px.
- `Card` variants: `default`, `raised`, `muted`, `ink`, `interactive`. Radius 20px.
- `Badge` (6px corners): `default|brand|success|danger|warn|outline|pro|ink`.
- `Tabs` and `Segmented` are iOS-style segmented controls.
- `Progress` defaults to cobalt.
- App pages: wrap content in `AppPage` and start with `AppTitle` (`src/components/app/app-shell.tsx`). Marketing pages use `Container` + `PageHeader`/`SectionTitle`.

## Layout

- **Marketing** (`src/app/(site)`): translucent sticky header, 1152px container, left-aligned headlines, generous vertical rhythm (py-20 to py-28 sections).
- **App** (`src/app/(app)`): sidebar (Home, Practice, Grand tests, Events, Raynuc / Study: Topic mastery, Formula sheets, Library, Study plan, Progress, Test history, Bookmarks, Merit calculator), today's usage meters, account menu. Phones get a bottom tab bar. Content max 1120px, left-aligned.
- **Focus** (`src/app/(focus)`): exam and sprint runners, no chrome.

## Motion

One purposeful moment per screen (score ring filling, countdown, panel sliding in). Motion answers actions. No fade-up on every section. Respect `prefers-reduced-motion`.

## Writing

Sentence case. Plain verbs. Buttons say what happens ("Start sprint", "Submit paper"). Empty states tell the student what to do next. Never invent numbers, testimonials or people.

## CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Related Instructions

- `.claude/CLAUDE.md` — **Marketing rules, brand voice, approved messaging, and copy-review process.** Read before writing any user-facing copy.
- `docs/brand-voice.md`, `docs/marketing-playbook.md`, `docs/MARKETING_BRIEF.md` — source-of-truth marketing docs.

## Commands

```bash
npm run dev      # Next.js dev server on localhost:3000
npm run build    # Production build
npm start        # Serve production build
npm run lint     # next lint (ESLint via eslint-config-next)
```

`npm test` runs the unit tests in `lib/*.test.ts`.

## Environment

Waitlist API requires `.env.local` with Google Sheets service-account credentials (see `ENVIRONMENT_SETUP.md`):
- `GOOGLE_SHEETS_CLIENT_EMAIL`
- `GOOGLE_SHEETS_PRIVATE_KEY` (preserve `\n` literals)
- `GOOGLE_SPREADSHEET_ID`

Without these, `/api/waitlist` will fail at runtime but the site builds fine.

## Architecture

**Stack:** Next.js 14 (App Router) + React 18 + TypeScript + Tailwind + shadcn/ui, deployed on Vercel.

**Pages:**

- `app/page.tsx`: the homepage, "The Long Arm". Everything is in `components/long-arm/`. `LongArm.tsx` holds the sections and copy, `useLongArm.ts` draws the arm and moves the hand (outside React, by setting attributes on `data-arm` elements), `HandNav.tsx` is the finger menu, `long-arm.css` the styles. The curve math is in `lib/arm-path.ts` and has tests. The arm is routed from measured section positions, so moving a section moves the arm, but adding one means adding waypoints in `plan()`.
- `app/notebook/`: the blog, written in `content/notebook/*.md`, components in `components/notebook/`.
- `app/privacy/`, `app/terms/`, `app/delete-account/`.

`components/marketing/Footer.tsx` and `GooglePlayButton.tsx` are shared. The other files in `components/marketing/` are the previous gold-thread homepage. No page uses them; only `.design-sync/entry.tsx` still imports them. Legacy static HTML at the repo root is not served by Next and should be ignored unless explicitly working on it.

**API:** `app/api/waitlist/` — single POST endpoint that appends emails to a Google Sheet via `googleapis`. This is the only server-side logic in the app.

**Styling:** Tailwind with shadcn/ui conventions. `lib/utils.ts` provides the standard `cn()` helper (clsx + tailwind-merge). UI primitives live in `components/ui/`. Brand colors (the app's Riso Print palette) are documented in `.claude/CLAUDE.md` — respect them when adding UI.

**Client components:** The homepage and footer are client components; the notebook and its figures are server components. Keep server/client boundaries explicit when adding routes.

## Conventions

- Absolute imports from repo root are **not** configured; use relative paths (`../components/Foo`).
- When changing copy, follow the messaging rules in `.claude/CLAUDE.md` — never use deprecated names (MindGarden, Foci) and never position Mind Clear as a general productivity tool.

# The Mountain View Institute of Applied Coffee Science (MVIACS)

A small, serious research instrument for a not-at-all-serious question: who makes the
best cappuccino, and who makes the best single-origin pour-over, within a mile of the
office. Built for the Royal Society for Caffeine Research.

No backend, no account, no map API, no API key. Everything lives in your browser's
`localStorage` until you export it.

## Setup

Requires Node.js 18+ (developed against Node 22).

```bash
npm install
npm run dev
```

This starts a local dev server (Vite will print the URL, typically
`http://localhost:5173`).

## Build

```bash
npm run build
```

Output goes to `dist/`. Preview the production build locally with:

```bash
npm run preview
```

`npm run build` must succeed with no errors before this is considered done — it does,
as of this writing.

## Data storage

All data is stored client-side in `localStorage`, under versioned keys:

- `mviacs.v1.shops` — the coffee shop candidate list
- `mviacs.v1.tastings` — logged findings (the tasting log)
- `mviacs.v1.fellows` — the committee roster
- `mviacs.v1.comments` — informal field observations per shop

Nothing is sent to a server. Clearing your browser's site data for this app, or using
a different browser/profile, starts fresh. Use **Methodology & Data → Export all data
(JSON)** before doing anything drastic.

Averages, evidence labels, and rankings are always *derived* from the tasting log at
render time — they are never themselves stored, so there's no way for a cached number
to drift out of sync with the underlying findings.

### Replacing the seed data

On first load (or whenever no shop collection exists yet in `localStorage`), the app
seeds itself from `src/data/coffee-shops.seed.json`. To change the starting roster of
candidate shops, edit that file before building. Each entry looks like:

```json
{
  "id": "some-stable-id",
  "name": "Shop Name",
  "address": "123 Main St, City, ST",
  "kind": "coffee-focused",
  "status": "active",
  "champion": "cappuccino",
  "note": "Optional free-text note shown on the shop card."
}
```

- `kind` is `"coffee-focused"` or `"bakery-cafe"`.
- `status` is `"active"`, `"unverified"`, or `"upcoming"`. Upcoming shops cannot
  receive tastings; unverified shops require an in-form confirmation before a tasting
  can be logged.
- `champion` is optional and, at present, only meaningful as `"cappuccino"` — it marks
  a shop as the founding champion on the Research Index, independent of any computed
  leaderboard average.

Editing the seed file only affects **new** browsers/profiles that haven't stored a
shop collection yet. To reset an existing browser back to the seed data, either clear
this site's `localStorage`, or use **Methodology & Data → Import a backup** with
`replace` mode and a JSON file whose `shops` array matches what you want.

## Design notes

- **Prince Alex rating control** (`src/components/PrinceAlexRating.jsx`): a five-head
  rating widget using the supplied `prince-alex-happy.png` / `prince-alex-sad.png`
  images (`public/assets/`). It's fully keyboard operable (arrow keys, Home, End,
  Enter, Space), supports hover/focus preview that reverts on blur, and treats
  "unrated" as a distinct state from a score of zero.
- **Routing**: a tiny hand-rolled hash router (`src/lib/router.js`) — no router
  dependency, but URLs are still shareable/bookmarkable (e.g. `#/shops/dana-street-roasting-company`).
- **No fabricated data**: Dana Street Roasting Company's cappuccino championship is a
  fixed founding designation from the seed data (`champion: "cappuccino"`), never a
  computed average. It appears alongside, but separately from, the real leaderboard.

## A note on the Prince Alex images

The two supplied source images of the "sad" expression were nearly identical; one was
used for `prince-alex-sad.png` and the other was not included. Both PNGs also arrived
with a faint checkerboard baked in as ordinary opaque pixels (a common artifact of
AI image generators asked for "transparency"), rather than a real alpha channel. That
checkerboard was converted to true transparency — the artwork itself (Alex's face,
expression, and crown) was not redrawn, recolored, or otherwise altered — so the heads
sit cleanly on the app's cream background instead of showing a pale rectangular patch.

## Fonts

The type system uses no remote font requests — display headings use a system serif
stack (Georgia and friends), UI text uses the system sans stack, and metadata/accession
labels use `ui-monospace`. This was a deliberate choice made during the Archive UI
restyle (see below) so the app never depends on network access to render correctly.

## The Archive UI (museum research archive / specimen catalog)

The app was restyled from its original parchment-card look into a "museum research
archive" direction: a dark charcoal navigation rail with brass accents, specimen
record cards with accession numbers, and a protocol-binder treatment for the
Methodology page. Key pieces:

- **Design tokens** — `src/styles/tokens.css` defines the `--archive-*` custom
  properties (paper, ink, brass, burgundy, green, sidebar colors) as the source of
  truth. Older token names (`--paper`, `--ink`, `--burgundy`, etc.) are aliased to
  these so existing component CSS didn't need a line-by-line rewrite.
- **Shell** — `ArchiveShell` + `ArchiveSidebar` replace the old top header/bottom nav.
  Desktop (≥1100px) gets a full labeled rail; tablet (768–1099px) gets a compact
  icon-only rail with `aria-label`/`title` tooltips; mobile (<768px) gets a sticky top
  bar with an accessible drawer (focus trap, Escape to close, focus returns to the
  trigger button, body scroll lock while open).
- **Shared record components** — `ArchivePageHeader`, `ArchivePlaque`,
  `ArchiveRecordHeader`, `ArchiveMetadataGrid`, `ArchiveStatusTag`, `ArchivePortrait`,
  `ArchiveMetricPanel` (see `src/components/`) give every page the same vocabulary
  instead of one-off styling.
- **Accession numbers** — `src/lib/accession.js` derives display labels like
  `CAP-2026-0001`, `SHOP-0006`, `FELLOW-0001` from real record timestamps and array
  order. Nothing is invented: an empty category shows "Awaiting first submission" or
  an em dash instead of a fabricated ID, and the exact placeholder values from the
  design mockup (`CAP-2024-0001`, `SOP-2024-0001`, `May 12, 2024`) never appear in the
  app.
- **Log Evidence** is now organized into five labeled fieldsets (Researcher
  Identification, Study Subject, Prince Alex Classification, Preparation Variables,
  Field Notes) instead of one flat form.
- **Methodology & Data** uses numbered protocol sections (01–04) instead of plain
  headings.

All existing functionality — search/filter/sort, add/edit/delete tastings and
comments, join/remove fellows, independent cappuccino/single-origin ratings,
localStorage persistence, JSON/CSV export, JSON import with merge/replace preview,
unverified/upcoming shop protections, and the full keyboard/mouse/screen-reader
behavior of the Prince Alex rating control — was preserved and re-tested against the
new UI, not rebuilt from scratch.

A few deliberate differences from the reference screenshot, all intentional:

- The reference's ornate laurel-wreath-and-mountain crest is a mockup placeholder, not
  a production asset (per the brief). The existing circular `InstituteSeal` component
  is used instead so the mark can be swapped later without touching layout.
- No `EST.` year metadata line appears in the hero, since the app has no real
  founding-year value to display.
- Two contrast fixes were made beyond the brief's starting palette: eyebrow/label text
  and the "unverified" status tag were darkened slightly (a new `--archive-brass-text:
  #806334` token) after measuring their contrast against WCAG AA and finding the
  original lighter brass failed on light paper backgrounds.

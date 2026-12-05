# Design contract: 04 The Lab, tiered restructure

Written before any layout choice, per the anti-ui-slop skill. Branch
`lab-tiered-restructure`. The target image for this build is
`/tmp/lab-tiered-target.webp` (a generated layout reference only: its copy
is invented and was not used; every word and number on the page comes from
`data/work.tsx`).

## The section's job

A visitor must tell, in one glance, which lab builds carry proof they can
check and which are smaller experiments, then open any of them.

## Mode

Experience. A portfolio section: the work leads, the interface recedes.

## Hierarchy

1. Heading and one-sentence description.
2. Featured row: three larger cards, Cynex, SatsLoom, NutCheck, each with a
   proof chip first.
3. Subhead and compact list: eight dense rows, one per remaining build.
4. Category filter, which applies to the compact list only. The featured
   row is always visible.

## Workflow

Read the heading, scan the three featured proofs, scan the list rows, open
a Live demo or a Source repo.

## Allowed components

The project's own Eyebrow, SectionTitle and Icon; the existing
`.project-card`, `.project-tags` and `.project-action` styles; the existing
`.filters` control with a sliding pill added (Lucian #039 behaviour, mapped
to the project's tokens); hairline list rows; proof chips and joint badges
in the project's mono face. No new dependencies, no images for lab entries.

## Required states

- Filter: All, Product, Protocol, Agent, Tooling. Counts count list rows.
  Featured row never filters away.
- Empty filter result: a line saying nothing in this category is in the
  list, with a reset to All. (No current category is empty; the state
  exists so a future entry cannot strand a visitor.)
- Hover, focus and active on filters and links; keyboard: Tab to a filter,
  Enter or Space to apply it, Left and Right arrows to move between
  filters.
- Long and short copy: featured taglines stay full length; list rows carry
  a one-sentence short line.
- Reduced motion: the pill glide and row stagger stop; the global
  `prefers-reduced-motion` block already removes transitions and
  animations.
- No horizontal overflow at 360px; 40px minimum tap targets on lab links
  and filters.

## Responsive rules

- Featured row: three columns, two at 1020px, one at 600px, following the
  existing `.projects-grid` breakpoints.
- Compact rows: name, one line, tags and links in one row at desktop; at
  600px and below the row stacks, links on their own line, full width.

## Rejected patterns

- The flat eleven-card grid this replaces.
- Filler metrics and invented proof. Proof chips use only: Cynex, 41
  receipts verified; SatsLoom, 179 tests, live mode; NutCheck, 293 tests.
- Win or result claims. NutCheck winners are still pending; Cynex judging
  has no result on record. Neither is claimed to have won.
- Decorative gradients, tilt, glow, stock imagery, screenshots for lab
  entries (none exist; none faked).
- Middle-dot-joined meta strings and decorative status dots in new copy.
  The old status dot is dropped from the new section; live versus
  source-only is stated in words.
- A second card grid for the list. The list is rows with hairline rules,
  not cards.

## Copy

- Heading: "More work, with the proof." Description: "Three lab builds
  carry proof a visitor can check: receipts on chain, tests passing, a
  live mode that shipped. The rest are smaller experiments, each one
  solving a question I could not answer any other way."
- Subhead: "The rest of the lab".
- No em dashes anywhere in visible copy.

# Splash: boot check — design contract

## The screen's job

Before the site content displays, the visitor sees a short boot check that
states the site's own verified proof, then the content opens. One glance:
this page's claims are checked, and the checks are the same numbers the hero
already shows.

## Mode

Experience. The visitor is inside the opening moment, once per session.
The interface recedes: no navigation, no hero, just the check.

## Hierarchy

1. The name, Akinola Adejoke, small, in the body face.
2. Three check lines, in DM Mono, each appearing in turn with a tick.
3. A Skip control, visible from the first frame, bottom right.
4. A one-line note under the checks: what the numbers are.

## Workflow

Visitor lands -> splash covers the viewport -> lines check in over about
0.9 seconds -> splash lifts and the content is revealed. Tap anywhere,
Escape, or Skip dismisses it at once. Returning visitors in the same
session see no splash.

## Check lines (verbatim, from lib/site.ts HERO_PROOF, nothing invented)

- "225 automated tests — green"
- "17 live demos — linked"
- "17 open-source projects — linked"

The words "green" and "linked" say what the numbers mean on this page:
the tests pass, and every demo and project carries a link a visitor can
open. They are not live network probes, and they do not claim to be.

## Timing

Lines appear at roughly 0ms, 120ms, 240ms. The splash lifts at about
1,800ms and is gone by about 2 seconds. That is longer than the first
draft's 1.2 second budget, and the change is deliberate: with a 950ms
timer the three lines are visible together for about half a second, which
no visitor can read and no test can act on (the Skip control unmounted
mid-click under parallel load). The splash still never traps the visitor:
Skip, Escape, or a tap dismisses it at once, and it shows once per
session.

## Allowed components

The project's own tokens and faces only: page background, ink, muted,
green, lime, line; DM Sans for the name, DM Mono for the check lines.
No new dependency, no new font, no new colour.

## Required states

- Boot: lines checking in, in order.
- Dismissed: splash gone, content revealed, no layout shift.
- Reduced motion: no splash at all, content shows at once.
- No JavaScript: no splash at all, content shows at once.
- Keyboard: Skip is a real button, Escape dismisses, focus moves to the
  skip control on open and back to the page on close.
- Narrow: 375px, no horizontal overflow, 40px minimum tap targets.

## Responsive rules

Desktop: lines centred in the viewport, one column, generous measure.
Mobile: same lines, same order, smaller type floor kept, Skip stays
reachable at the bottom right.

## Rejected patterns

- A loader spinner with no information in it.
- A progress bar that fills on a timer and pretends to measure something.
- A logo animation that runs longer than the content it delays.
- A splash on every page load, or one that cannot be skipped.
- Any claim a live probe did not make: no "pinging demos", no fake
  network checks, no invented receipt or merchant.
- The flat card grid, the gradient hero, the dashboard shell: none of
  these belong to an opening that is three lines of type.

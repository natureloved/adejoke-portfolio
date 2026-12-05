# Hero: money in motion — design contract

Written before any layout choice. Branch: hero-money-in-motion.

## The screen's job
Show, inside the hero art area, a Lighnib payment travelling and settling
into a verifiable receipt, so the headline "I build software that moves
money" is demonstrated rather than only stated. The visitor must be able to
read the headline, the proof stats and the three calls to action from the
first paint, and must be able to replay the journey.

## Mode
Experience. The hero is the portfolio's opening scene; the artifact (a
payment settling) leads, the interface recedes.

## Hierarchy
1. Headline, proof stats, calls to action (unchanged, left column).
2. The journey in the art area: wallet, Lightning rail, merchant till,
   receipt as the end state that stays on screen.
3. A small DrawBound line under the journey, keeping the flagship present.

## Workflow
Visitor reads the headline. The journey plays once, about 2.4 seconds:
wallet sends, a coin travels the rail with a small arc, the till accepts,
the receipt stamps settled. The receipt stays. The visitor can pick an
amount (100, 500 or 1,000 sats) and send again. Every amount is labelled
a simulation on test sats.

## Facts used, and only these
- Lighnib: Lightning merchant payments for Lagos traders, wallet-as-key
  via NWC, daily budget ₦50,000, every payment bound to the purchase as a
  verifiable receipt, a named mediator settles disputes from the receipt.
- Demo rate ₦84,000,000 per BTC, snapshot 20 Nov 2026 (Lighnib README):
  100 sats = ₦84, 500 sats = ₦420, 1,000 sats = ₦840. The rate is a
  snapshot, not a live feed, and the journey says so.
- Demo runs on Mutinynet test sats, not mainnet. The seed run verified
  10 live 100-sat receipts, and the live e2e run settled a 150-sat
  payment to a verified bound receipt (Lighnib README).
- No merchant name, no product, no receipt number is invented. The
  receipt shows the amount, the naira equivalent, "settled", "bound to
  the purchase", "test sats on Mutinynet", and the rate snapshot date.

## Allowed components
The project's own tokens and components only (Hero, Icon, existing
`.btn`, `.art-board`). CSS transitions and one WAAPI coin animation in
the component. No new dependency. GiveMotion was considered and
rejected: it renders video, not a live, interactive hero. No motion
library: the journey is predetermined motion under load, which CSS
does best.

## Required states
Idle, sending, travelling, settling, settled (receipt stays).
Reduced motion: settled at once, no auto-play, no coin travel, but the
amount chips and Send stay available: sending still steps the status
text to settled without moving anything.
No scripting: the settled receipt is server-rendered and visible, and
the send controls only appear after hydration, so there is never a dead
button. Keyboard: amount chips and Send are real buttons with visible
focus. The settled receipt is announced with aria-live polite.

## Responsive rules
The art area sizes to the journey content (height auto at all widths),
because the journey is in-flow content, not an absolutely positioned
screenshot: the old fixed heights (475px desktop, 450px, 430px, 390px)
clipped the controls at 375px. It stacks under the copy at narrow
widths, as today. At 375px the rail and stations compress, the coin
path shortens, nothing overflows, nothing shifts the headline. Chips
and Send never wrap their own label (white-space nowrap); station
labels drop to 12px under 480px.

## Rejected patterns
A splash screen, loader, or intro that hides or delays the headline.
Gradients, glow blobs, tilt or hover-reveal cards. A fake live payment:
nothing here claims real money moved. An invented merchant, product,
receipt number, or metric. A card grid. Motion that loops for no reason:
the journey plays once, then rests on the receipt.

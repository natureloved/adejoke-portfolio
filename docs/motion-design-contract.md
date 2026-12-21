# Motion: extraordinary, in service of the proof

User direction, 2026-12-21: ELARSAGE gets a preview of the actual shop
with motion, and the site gets "nice motion and extraordinary level
ones", using the workspace motion tools, creatively. Motion serves the
spine (every claim links to something you can check); it never
decorates randomly.

## Skills and what each one decided

- **motion-design**: personality is Premium (portfolio, finance-adjacent):
  350/500/800ms palette, cubic-bezier(0.4, 0, 0.2, 1), no overshoot,
  entrances decelerate, one hero motion per moment, primary + secondary
  + ambient layers, stagger totals under 500ms, upward = arrival.
- **motionmaxxing**: not everything fades up. Each surface gets a
  distinct, ownable move; proof is the largest share, so the ELARSAGE
  preview is the hero beat of Selected work; arrivals decelerate;
  scale is spent, not sprinkled; review from rendered frames.
- **emil-design-eng**: strong ease-out cubic-bezier(0.23, 1, 0.32, 1)
  for UI, UI motion under 300ms, press scale(0.97), never scale(0),
  transitions over keyframes for interruptible UI, blur(2px) to mask
  the plain/technical crossfade, hover gated behind
  (hover: hover) and (pointer: fine), @starting-style for filter
  remounts.
- **improve-animations**: audit categories applied to the existing
  surface (the old .project-card `appear` keyframe and bare 0.2s
  transitions are replaced by tokenised curves; no transition: all,
  no layout properties anywhere).
- **review-animations**: the verdict pass at the end, against its ten
  standards, recorded in the commit report.

No dependency added. Plain CSS transitions/keyframes plus one small
client component (components/Motion.tsx) for arming reveals, count-up
and parallax. Transform and opacity only (clip-path for the headline
and hire-for rule, filter blur 2px for the reading crossfade).

## The system

Tokens in :root: --ease-out, --ease-in-out, --ease-premium,
--dur-quick 160ms, --dur-standard 280ms, --dur-reveal 560ms.

Reveal contract (the safety core):

- Server markup is final state. With no JavaScript, everything is
  visible; nothing is hidden behind animation.
- Motion.tsx arms [data-motion] elements only when JavaScript runs,
  IntersectionObserver exists, and the visitor has not asked for
  reduced motion. Arming adds the pre-state; intersection adds .is-in.
- The boot-check splash owns the first ten seconds: reveals and the
  count-up wait until the splash lifts, so the hero entrance is seen,
  not spent behind the overlay. Repeat visits and ?splash=0 start at
  once.
- Failsafes: anything still armed six seconds after arming is settled
  by force. Reduced motion never arms, and a CSS override pins
  [data-motion] to final state under reduced motion regardless.
- Stagger: groups ([data-motion-group]) stagger their children
  0/60/110/170ms, non-uniform, total under 500ms. One entrance per
  container.

## Per surface

- **Hero**: staged entrance after the splash lifts. Eyebrow fades,
  headline unmasks upward (clip-path + translateY, 700ms premium),
  description and actions rise in sequence, the art board settles
  scale 0.98 to 1 while the deploy and code cards trail it by 120 and
  200ms (follow-through). Proof numbers count up to their real values
  (311, 9, 8) over 900ms, decelerating, landing exactly; the settled
  text is what assistive tech and tests read.
- **Section headings**: eyebrow line draws (scaleX), title rises,
  description follows. Same grammar every section, so the page has
  one recognisable entrance.
- **Hire-for line**: the lime rule under it draws left to right as it
  arrives. The claim is underlined by motion, literally.
- **ELARSAGE callout**: the hero beat. A live preview of the real
  shop (iframe embed of elarsage-gadgets.vercel.app, lazy-mounted
  when the callout approaches the viewport, pointer-events none so
  the Live button stays the one link) inside a browser-chrome frame.
  The preview slowly pans (scale 1.06, translateY drift, 16s sine,
  alternate) so the shop feels open, not photographed; hover lifts
  the frame and deepens the pan; scroll parallax moves it at 0.35x
  against the copy. A screenshot could not be captured from this VM
  (Chromium cannot tunnel out), and a fabricated render presented as
  a capture would break the spine, so the preview is the shop itself.
- **Flagship cards**: stagger entrance, hover lift with the screenshot
  scaling inside its frame and the hint sliding up, press settles.
  Filter changes re-enter via @starting-style, interruptible.
- **Lab cards**: stagger entrance, proof chips pop after the card
  lands (secondary layer), hover lift.
- **Buttons and actions**: press scale(0.97) in 160ms, arrows travel
  on hover. Feedback, not decoration.
- **Plain/technical toggle**: sliding thumb (240ms ease-in-out,
  interruptible transition), and the swapped paragraphs crossfade
  with a 2px blur mask so the two registers read as one text
  transforming, not two texts swapping.
- **Modal**: scale 0.96 + rise, 260ms premium curve, backdrop fades.
  Centered origin, as a modal should be.

## Hard limits kept

Reduced motion: no arming, no pan, no parallax, no count-up; final
state everywhere; the existing global reduced-motion kill-switch
stays. No layout shift (pre-states are transform/opacity/clip only,
preview frame reserves its aspect box). No horizontal overflow at
375px. Hover motion gated to fine pointers. Keyboard focus never
trapped or hidden by motion; focus rings unchanged. The splash is
untouched.

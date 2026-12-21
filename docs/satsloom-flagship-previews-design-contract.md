# SatsLoom flagship, live previews, sections 05 and 06, motion everywhere

User direction, 2026-12-21: the ELARSAGE live preview landed ("I love
the way you did the elarsage preview"), so do the same for the other
projects; remove DrawBound as flagship and replace it with SatsLoom
(DrawBound drops to the lab, his pick); section 06 Questions needs to
be worked on and arranged properly; the Story section's "WHERE I WORK"
board reads as unfinished placeholder bars and needs real content;
and, verbatim, "I need smooth and creative motion implementation
across the website." Motion quality is a headline deliverable, judged
per section, not the same fade-up repeated.

## New shape

Flagships, renumbered: **01 SatsLoom** (the promotion leads the grid,
directly under the ELARSAGE callout, so the first two things a hiring
manager meets are the live client shop and the live merchant router),
02 Acadex, 03 Voz, 04 Lighnib, 05 Verdict. Lab featured: Cynex,
NutCheck, DrawBound. ELARSAGE callout unchanged above the grid. Nine
projects total, unchanged. The hire-for line ("The five builds below
are the evidence") stays true as written.

SatsLoom gets a full flagship entry built from its lab copy plus
verified facts only: self-hosted merchant settlement router for Tachi,
live at satsloom.vercel.app, 436/436 tests, merchant accounts live,
real BOLT11 invoices on its own Lightning node, credited only on
preimage reveal. Honest limits stated on the card: signet, not
mainnet; merchant accounts have no verification or password reset yet;
merchant Xverse was removed and customer Xverse is blocked upstream,
so no wallet-connection path is claimed. DrawBound becomes a lab
featured entry, proof chip "311 tests", honest framing kept (live
fixture on Tachi signet, live DRAW is proof-gated self-transfer not
lender credit, live UNLOCK unproven, x-only-key rule). Joint credit
on Verdict, Cynex, NutCheck unchanged.

## Hero art decision

The hero art board framed DrawBound's screenshot because DrawBound
was flagship 01. Keeping it would promote a lab build in the largest
visual on the page; swapping in a SatsLoom screenshot is impossible
honestly (none exists, and this VM's browser cannot capture one).
So the hero frame becomes a **live preview of SatsLoom itself**,
same treatment as ELARSAGE: browser chrome, host label, pulsing dot,
slow pan. It mounts lazily after the splash lifts (or on approach on
repeat visits), so first paint and the boot check never pay for it.
The deploy card and code card are rewritten for SatsLoom (merchant
settlement, preimage check). Reasoning: the hero's largest visual
stays evidence, now of the flagship it introduces, and the preview
treatment the user loved starts at the top of the page.

## Live previews: who frames, who does not

Framing headers checked 2026-12-21 (`curl -sI`):

| Project | Live URL | Framing | Treatment |
| --- | --- | --- | --- |
| ELARSAGE | elarsage-gadgets.vercel.app | allowed | live preview (existing) |
| SatsLoom | satsloom.vercel.app | allowed | live preview (hero, card, dialog) |
| Voz | voz-three.vercel.app | allowed | live preview (card, dialog) |
| Lighnib | lighnib.vercel.app | allowed | live preview (card, dialog) |
| Verdict | verdict-tari.vercel.app | allowed | live preview (card, dialog) |
| Cynex | cynex-nine.vercel.app | allowed | live preview (lab card) |
| NutCheck | nutcheck.vercel.app | allowed | live preview (lab card) |
| Acadex | acadex-gamma.vercel.app | **blocked**: `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'` | keeps screenshot |
| DrawBound | drawbound-eight.vercel.app | **blocked**: CSP `frame-ancestors 'none'` | keeps screenshot (lab card) |

One generalised component (`components/LivePreview.tsx`, replacing
ShopPreview) with the ELARSAGE behaviour exactly: mounts only when
it approaches the viewport (240px root margin), scaled from a 1200px
render, `pointer-events: none`, `tabIndex -1`, aria-hidden wrapper,
slow 16s pan, pulsing live dot, "Live preview" chip, loading
placeholder naming the project. Flagship card media becomes a div
(iframe inside a button is invalid nesting) with an overlay button
that opens the case study; the hint still slides up on hover/focus.

Performance, because seven live iframes on Nigerian mobile data is
the real risk: nothing mounts before it is approached; the hero
preview additionally waits for the splash to lift; the pan animation
pauses when its frame is off-screen (IntersectionObserver toggling
`animation-play-state`), so off-screen previews cost no compositing;
iframes are never unmounted once loaded, because remounting would
re-download the embedded page on every scroll back, which is worse
for data than keeping it. Initial page weight is unchanged: previews
are all below the fold or behind the splash.

This VM's browser cannot reach the internet, so local renders show
browser error pages inside the frames. Frame, chrome and layout are
verified here; the framed pixels are verified by the user on his
phone after push. Stated plainly, never claimed otherwise.

## Hero stats recount

436 automated tests (SatsLoom's suite, note "in the flagship
merchant router"), 9 live demos, 8 open-source projects. Basis: the
same nine projects, all nine with live links, eight with public
repos (ELARSAGE private). Updated in `lib/site.ts` HERO_PROOF, the
OG card, splash lines (derived, verified), README, tests, and the
regenerated resume. WHAT_I_DO examples move from DrawBound to
SatsLoom so the capability cards cite the flagship.

## Section 06, Questions, arranged

The two-column structure (questions, glossary) and the glossary ids
stay; the arrangement inside changes. Questions are grouped and
ordered hiring-first, because the hire-for line now leads the page:
**Hiring** (available, cost, timezone) then **Working together**
(non-technical teams, existing codebase, audit, AI, if it fails).
Group subheads with counts, the availability answer open by default
so the section opens with the answer a hiring manager came for, and
the availability copy now names the positioning (full-stack product
engineering) and the two live proofs (ELARSAGE shop, SatsLoom
router). No rates, timelines or availability claims beyond what the
copy already stated. Motion: items stagger in per column, the
chevron rotates on the premium curve, answers reveal with a short
rise-and-fade, summary hover shifts the question toward green.
Plain/technical: the glossary is the plain register's tool and stays
fully visible in both modes; nothing is hidden by the toggle.

## Section 05, the board, made real

The grey-bar desk illustration is replaced with a real two-fields
board: two labelled panels, **Radiography** (first-year student,
reading images, precision, refusing to guess) and **Software**
(full-stack and blockchain, shipping products people open), joined
by a spine line that draws as the board arrives, caption chip "Two
fields, one instinct." kept. Every word comes from the section's
existing copy; no institution, employer, location or credential is
invented. The facts chips and signature get motion (chips stagger,
signature settles from its tilt) and the footer band closes cleanly
into section 06. The `.desk-visual` landscape frame and `.desk-note`
caption contracts the tests assert are preserved.

## Motion per section, and the skill behind each

System unchanged: tokens `--ease-out` / `--ease-in-out` /
`--ease-premium`, 160/280/560ms, transform/opacity/clip only, markup
in final state, Motion.tsx arms only with JS + no reduced-motion,
splash owns the first ten seconds, 6s failsafe. Smoothness rules:
no layout properties animated anywhere, `will-change` only on the
parallax preview, pan animations pause off-screen, hover gated to
fine pointers, press scale 0.97.

- **Nav** (emil-design-eng): scrolled state already toggles a class;
  the header shadow and background now transition on the standard
  curve instead of snapping, active-section dot slides its emphasis.
- **Hero** (motion-design, motionmaxxing): existing staged entrance
  kept; the art board's live preview pans ambiently once mounted,
  deploy/code cards trail as before, numbers count to 436/9/8.
- **Toolkit** (motion-design): tools fade in stagger (existing),
  hover lift added on fine pointers.
- **Hire-for line** (motionmaxxing): lime rule draws under the claim
  (existing, kept).
- **ELARSAGE + previews** (motion-design ambient layer): slow pan,
  parallax on the callout only, hover deepens frame shadow; card
  previews pan at the same tempo so the page has one ambient rhythm.
- **Flagship cards** (emil-design-eng): stagger entrance, hover lift,
  preview/screenshot scale inside frame, hint slides up, press
  settles; filter remounts re-enter via @starting-style.
- **Capabilities** (motion-design): service items stagger (existing),
  icons settle with a slight scale follow-through; process steps
  stagger and the dashed connector draws (scaleX) behind them.
- **Lab** (motionmaxxing): cards stagger, proof chips pop after
  landing, previews pan; DrawBound's screenshot breathes on hover
  like the flagship media.
- **Story** (motion-design): drive block settles, chapters rise in
  sequence, board panels arrive from their own sides, spine draws,
  chips stagger, signature settles.
- **FAQ 06** (emil-design-eng, improve-animations): column stagger,
  chevron rotation, answer reveal; details/summary stays native so
  no-JS and keyboard behaviour are untouched.
- **Contact** (motion-design): panel settles, headline rises, the
  lime panel's actions trail; modal curve already premium.
- **Footer** (motion-design): brand and socials fade-rise as the
  page closes; social icons lift on hover.
- **Back-to-top** (emil-design-eng): existing show/lift behaviour,
  transform transition on the standard curve, press scale.

Judged at the end against review-animations standards; anything
that could not be made smooth is named in the report.

## Hard limits kept

No em dashes in visible copy. No invented metrics, users, orders,
revenue or wins. Testnet/signet/test-sats labels plain. Tokens
unchanged. 40px tap targets, WCAG AA, no overflow at 375px.
Reduced-motion and no-JS visitors see the finished page with exact
numbers; previews still mount under reduced motion (content, not
motion) but never pan. Splash untouched. Plain/technical toggle
keeps working.

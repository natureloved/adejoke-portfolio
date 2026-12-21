# Design contract: hire-for line, real shop first, cut the volume

Date: 2026-12-21. Branch: hire-for-cut. Status: draft for user review, not pushed.

## Why

Reviewer feedback the user accepted, in three parts:

1. The top reads as a project gallery. What the user wants to be hired for
   sat in the FAQ. The answer now sits above the projects, and the projects
   back it.
2. Almost everything at the top is testnet or hackathon, and a hiring
   manager discounts that. The one build with a real shop and real customers
   was buried in the Lab compact list. It is now surfaced plainly near the
   top, labelled as what it is.
3. The volume works against the reader: 7 flagships plus 11 lab entries
   asked the reader to rank 18 things. Cut to 9 shown in total.

## The hire-for line

Placed in the Selected work section heading, replacing the old description
(which also still said "Four builds" from an earlier shape of the page):

> Hire me for full-stack product engineering: web apps, payments and
> protocols, shipped end to end. The five builds below are the evidence,
> and every claim links to something you can check.

Full-stack product engineering, general, was the user's pick. The hero
headline, stats, CTAs and the boot-check splash are untouched. The FAQ
availability answer stays; the answer no longer lives only there.

## ELARSAGE GADGETS placement

A wide callout card at the top of the Selected work section, above the
flagship grid, before the first testnet build is met. It states plainly
that this one runs a real shop: a live gadget shop for a real storefront
in Computer Village, Ikeja, guests check out without an account, orders
reach the shop on WhatsApp, printable IMEI receipt behind the admin. Live
link only; the repository is private and stays unlinked. No user counts,
order numbers or revenue are claimed, because none are verified.

Acadex stays a flagship and is the second real-institution proof. Testnet
status stays labelled in the open on the rest: DrawBound on signet (hero
deploy card and case study), Lighnib on test sats, Cynex on NEAR testnet,
SatsLoom on signet. No hackathon win is claimed anywhere.

## The cut

Flagships 7 to 5. Kept: DrawBound, Acadex, Voz, Lighnib, Verdict.
Cut:

- PegWatch. A named hackathon build (Runtime Hackathon, September 2026)
  whose proof values are design parameters (risk tiers, breach counts),
  not results, and whose agent-with-a-budget story is now told better by
  Cynex in the lab. Cutting it also removes the only Agent flagship, so
  the Work filter loses its Agent button rather than filtering to zero.
- TipWall. A named competition build (Nimiq Mini Apps) and the smallest
  flagship in scope; its payments story overlaps Lighnib, which is newer,
  deeper and closer to the user's market. Its proof (10 languages, 0
  percent cut) is real but thin next to the five kept.

Lab 11 to 3 featured, compact list dropped entirely. Kept: Cynex,
SatsLoom, NutCheck (the three with checkable proof chips). Cut from the
site: Proof of Rest, Staxiq, ExpatShip, Deadman Vault, HashPilot,
TonPilot, StashFlow. ELARSAGE GADGETS survives the cut in its new callout
place above the flagships, so the page shows 9 projects in total:
5 flagships, 1 live client shop, 3 lab builds.

Cutting removes projects from the site only. The repos and demos still
exist; the README lists the cut so any of it can be restored. The
PegWatch and TipWall screenshots stay in public/shots for the same reason.
WHAT_I_DO examples and the story copy were updated so no cut project is
named as evidence a reader cannot open.

## Counts, recounted from what the page now shows

Corrected 2026-12-21 after the first draft shipped stale proof: the
recorded state had moved on (DrawBound 311/311 live fixture, SatsLoom
436/436 live, UniSat removed upstream). The draft's 225 / 8 / 8 below
was wrong and is replaced by:

- 311 automated tests: DrawBound, current suite.
- 9 live demos: all 9 projects on the page, SatsLoom included since its
  public site went up (all 9 URLs verified HTTP 200 on 2026-12-21).
- 8 open-source projects: 5 flagships plus Cynex, SatsLoom, NutCheck.
  ELARSAGE's repository is private and is not counted.

Hero stats, the OG card, the splash check lines (derived from HERO_PROOF),
the README and the generated resume all carry the same numbers.

## Design system

Unchanged: page #fbfcf5, card #f7f8f3, ink #16210f, muted #6b7269,
green #2c4531, lime #dff3a4, line #e6ead9; DM Sans, DM Mono, Instrument
Serif accents. The callout reuses the lab featured card surface (white,
hairline border) at full width so it reads as part of the same system,
with the existing proof-chip and tag styles. No new colours, fonts or
dependencies. Plain/technical toggle and the 10-second boot-check splash
are untouched. 40px minimum tap targets, no horizontal overflow at 375px.

## Target image

No image generation tool is available to this run, so no target image was
generated. The existing page and its design system are the target; the
new elements reuse its card, chip, tag and button styles exactly, and the
result is inspected from real renders at 1280px and 375px instead.

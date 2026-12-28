import type { ReactNode } from "react";
import { Gloss } from "@/components/ui";

export interface Proof {
  value: string;
  label: string;
  /** Where a visitor can check the number: a repo, a CI run, a live page. */
  href?: string;
}

export interface Flagship {
  id: string;
  number: string;
  name: string;
  year: string;
  role: string;
  context: string;
  /** One line, no jargon. The whole reason the card exists. */
  headline: string;
  /**
   * The problem, told to someone who does not work in this field. A term in
   * brackets marks it as glossary-linked: `<Gloss term="Collateral">the word
   * the reader sees</Gloss>`. The glossary entry is what makes the plain
   * register self-sufficient rather than plain-until-a-word-you-do-not-know.
   */
  problem: ReactNode;
  /** What it actually does, in plain terms. */
  does: string[];
  proof: Proof[];
  tech: {
    stack: string[];
    how: { title: string; body: string }[];
    hard: string[];
  };
  /**
   * A real screenshot, for builds whose live site refuses framing
   * (Acadex sends X-Frame-Options: DENY). Frameable builds set
   * `preview` instead and show the live site itself.
   */
  shot?: { src: string; alt: string; caption: string };
  /**
   * Desktop visitors may opt into a live iframe. Never auto-loaded: the
   * default preview is the screenshot, so a dead backend cannot leak
   * console errors onto this page.
   */
  preview?: boolean;
  /** Public URL slug for `/work/[slug]`. */
  slug: string;
  links: { live?: string; liveLabel?: string; repo?: string };
  /** A joint build: the card says so instead of leaving it to the case study. */
  joint?: boolean;
  accent: string;
  category: "Protocol" | "Product" | "Agent";
}

export interface LabItem {
  id: string;
  name: string;
  year: string;
  tagline: string;
  stack: string[];
  note?: string;
  live?: string;
  repo?: string;
  category: "Protocol" | "Product" | "Agent" | "Tooling";
  /**
   * A featured lab entry carries a proof chip: one verifiable fact, nothing
   * invented. The lab is the three featured entries only; the compact list
   * was cut on 2026-12-21 (see docs/hire-for-cut-design-contract.md).
   * ELARSAGE GADGETS stays in this array so the resume generator keeps
   * reading it, but it renders as the live-shop callout in Work, not here.
   */
  proof?: string;
  proofHref?: string;
  /** A joint build: the tagline names the partner, the badge flags it. */
  joint?: boolean;
  /** Desktop visitors may opt into a live iframe. Screenshots are the default. */
  preview?: boolean;
  /**
   * A real screenshot for a build whose live site refuses framing
   * (DrawBound sends frame-ancestors 'none').
   */
  shot?: { src: string; alt: string; caption: string };
  /** The line shown on the lab row. */
  short?: string;
  /** Set when the build also has a case study at `/work/[slug]`. */
  caseSlug?: string;
}

export const FLAGSHIPS: Flagship[] = [
  {
    id: "satsloom",
    slug: "satsloom",
    number: "02",
    name: "SatsLoom",
    year: "2026",
    role: "Product & Lightning engineer",
    context: "Self-initiated. A merchant payments product, live on Tachi signet.",
    headline: "A merchant till that only credits payments it can prove.",
    problem: (
      <>
        A shop taking Bitcoin payments has a trust problem: a customer shows a screenshot, the
        merchant cannot tell a settled payment from a picture of one, and the money either
        arrived or it did not. <Gloss term="Settlement">Settlement</Gloss> is the moment money
        actually lands and cannot be reversed. SatsLoom issues the invoice itself and marks it
        paid only when settlement is proven, never when it is claimed.
      </>
    ),
    does: [
      "A merchant creates an invoice and shares a checkout link. The demo customer vault pays it, and the payment settles on the Tachi signet ledger in seconds.",
      "An invoice is marked paid only when the payment is committed on the ledger, with an explorer link for every transaction. A screenshot credits nothing.",
      "A second, Lightning rail credits only on a valid preimage. On the public site it runs on an in-process test node, not a networked one.",
      "Merchant accounts are live, and everything runs on test coins with no monetary value, labelled as such.",
    ],
    proof: [
      { value: "436", label: "unit and integration tests", href: "https://github.com/natureloved/SatsLoom/actions/workflows/ci.yml" },
      { value: "Tachi signet", label: "ledger every live payment settles on" },
      { value: "0", label: "payments credited on a screenshot or a claim" },
    ],
    tech: {
      stack: ["TypeScript", "Fastify", "Postgres", "Tachi signet", "Lightning"],
      how: [
        {
          title: "Proof, not a status flag",
          body: "On Tachi, an invoice is paid when an owner-signed transfer commits on the ledger. On Lightning, it is paid when the preimage hashes to the invoice's payment hash. A rail that reports paid without proof fails closed.",
        },
        {
          title: "Live and simulation never mix",
          body: "Live mode splits real invoices from simulation-only routes at the routing layer. A simulated payment cannot reach the ledger a real one settles into, and the interface labels which is which.",
        },
        {
          title: "Self-hosted, end to end",
          body: "The router, the merchant accounts and the checkout are one product you can host yourself rather than a wrapper around someone else's payment API, so the proof chain from invoice to credit stays inside one system.",
        },
      ],
      hard: [
        "Keeping the honest edges visible: merchant accounts have no verification or password reset yet, and the product says so instead of hiding it.",
        "Wallet paths that do not exist are not claimed: merchant Xverse was removed and customer Xverse is blocked upstream, so checkout does not pretend otherwise.",
        "Signet, not mainnet: payments settle on a practice network, labelled plainly until there is mainnet evidence to claim.",
      ],
    },
    shot: {
      src: "/shots/satsloom.webp",
      alt: "SatsLoom landing page for the merchant settlement router, live on Tachi signet.",
      caption: "The SatsLoom router, live on Tachi signet.",
    },
    preview: true,
    links: {
      live: "https://satsloom.vercel.app",
      liveLabel: "Open the router",
      repo: "https://github.com/natureloved/SatsLoom",
    },
    accent: "#f59e0b",
    category: "Protocol",
  },
  {
    id: "tipwall",
    slug: "tipwall",
    number: "01",
    name: "TipWall",
    year: "2026",
    role: "Product & full-stack engineer",
    context: "Self-initiated, for the Nimiq Mini Apps Competition.",
    headline: "Tip someone directly, and say why. They keep all of it.",
    problem: (
      <>
        Most tip jars take a cut, or hold small amounts until a creator reaches a withdrawal
        limit. They also lose the most useful part: why somebody paid. TipWall sends the money
        straight to the creator&rsquo;s own wallet and puts the reason on a public wall they can
        learn from.
      </>
    ),
    does: [
      "Anyone can set up a public wall and share one link. Supporters pick an amount, give a reason and leave a note.",
      "The money goes from the supporter's wallet to the creator's. TipWall takes no cut and never holds it.",
      "Every tip is checked against the Nimiq blockchain before it appears, so a claimed payment does not count.",
      "The tipping flow works in ten languages.",
    ],
    proof: [
      { value: "Live totals", label: "walls and tips, early testing included", href: "https://tipwall.vercel.app/explore" },
      { value: "0%", label: "platform cut on a tip" },
      { value: "10", label: "languages in the tipping flow" },
    ],
    tech: {
      stack: ["TypeScript", "Next.js 16", "Nimiq", "Redis", "Vitest"],
      how: [
        {
          title: "Verified on chain, not on trust",
          body: "Only mined transactions count. If the first check cannot confirm a tip, a scheduled worker looks again rather than showing it early.",
        },
        {
          title: "The wallet is the login",
          body: "Creating or editing a wall needs a signature from the owner's wallet, so there are no passwords to store or leak.",
        },
      ],
      hard: [
        "Helping visitors who have no Nimiq wallet yet: a link or QR code keeps their tip details so they can finish later.",
        "Letting owners hide unwanted notes without erasing the payment record behind them.",
        "Letting an owner delete a wall without someone else taking the name and impersonating them.",
      ],
    },
    shot: {
      src: "/shots/tipwall.webp",
      alt: "TipWall home page: 'Every supporter leaves a mark', with live totals for walls and tips and an example wall of notes.",
      caption: "The TipWall home page, with its live totals.",
    },
    links: {
      live: "https://tipwall.vercel.app",
      liveLabel: "Open TipWall",
      repo: "https://github.com/natureloved/TipWall",
    },
    accent: "#e4573d",
    category: "Product",
  },
  {
    id: "acadex",
    slug: "acadex",
    number: "05",
    name: "Acadex",
    year: "2026",
    role: "Product & full-stack engineer",
    context:
      "Self-initiated. Built from the calendar Lagos State University publishes on its website.",
    headline: "A university exam calendar that can't quietly go out of date.",
    problem: (
      <>
        LASU publishes its approved calendar as one static page. When the 2025/2026 session was
        extended by a week, the change was announced on social media, so students had to match a
        page against a post. Acadex makes the calendar the thing that changes, and
        shows exactly what changed.
      </>
    ),
    does: [
      "One searchable calendar for sessions, semesters, exams, registration and breaks, with the registry that creates them.",
      "Every date change leaves a permanent revision trail: badged as rescheduled, with a before/after diff.",
      "Separate admin, staff and student roles, re-checked against the database on every request, plus reminders a week and a day before each event.",
    ],
    proof: [
      { value: "Documented", label: "source or assumption behind every demo date" },
      { value: "0", label: "client JavaScript needed to read the public calendar" },
      { value: "Every", label: "date change keeps a before/after diff" },
    ],
    tech: {
      stack: ["Next.js 16", "React Server Components", "TypeScript", "Prisma 7", "Tailwind 4"],
      how: [
        {
          title: "Server-rendered by default",
          body: "The public calendar is finished on the server, so it works on a slow phone or a locked-down hospital network, and is shareable as a plain URL.",
        },
        {
          title: "Auth re-verified per request",
          body: "The JWT session cookie identifies the user; the role is re-read from the database on every request, so a permission change takes effect immediately rather than at next login.",
        },
        {
          title: "Append-only revisions",
          body: "Events keep a full revision trail instead of being overwritten, which is what makes a rescheduled exam auditable rather than arguable.",
        },
      ],
      hard: [
        "Keeping provisional data honest: the 2026/2027 demo dates are marked provisional in-app, because public sources conflicted when it was built, and the repo records where each date came from.",
        "Never exposing draft events publicly while still letting staff schedule them.",
        "Reminders that respect an event's actual audience rather than blasting everyone.",
      ],
    },
    shot: {
      src: "/shots/acadex.webp",
      alt: "Acadex landing page showing the 2026/2027 academic year calendar for Harmattan and Rain semesters.",
      caption: "The public calendar, server-rendered: upcoming sessions first, filterable and searchable.",
    },
    links: {
      live: "https://acadex-gamma.vercel.app",
      liveLabel: "Open the calendar",
      repo: "https://github.com/natureloved/Acadex",
    },
    accent: "#5eead4",
    category: "Product",
  },
  {
    id: "voz",
    slug: "voz",
    number: "03",
    name: "Voz",
    year: "2026",
    role: "Lead systems & AI engineer",
    context: "Cross-border remittance, redesigned around how people actually communicate.",
    headline: "Send money by saying it out loud. The person receiving it never has to read anything.",
    problem: (
      <>
        Cross-border remittance moves about $830 billion a year, mostly through services that charge
        5–7% and need someone to physically collect the money. Senders are often more fluent speaking
        than reading; receivers are often handed hexadecimal addresses in a language they do not read.
        Money apps assume reading. The corridor that needs them most lives in voice.
      </>
    ),
    does: [
      "You say what you want, \"send fifty dollars to my sister Ana for groceries\", in English or Spanish.",
      "It resolves the amount, recipient and route, then bridges to Solana without you choosing a chain.",
      "She opens a link, hears the message in her own language, and the money is in her wallet. No app, no wallet, no addresses.",
    ],
    proof: [
      { value: "$830B", label: "annual cross-border remittance market addressed" },
      { value: "2", label: "languages spoken end to end, not just translated" },
      { value: "0", label: "onboarding steps for the person receiving the money" },
    ],
    tech: {
      stack: ["TypeScript", "Next.js", "ElevenLabs", "Claude", "LI.FI", "Solana"],
      how: [
        {
          title: "Speech to structured intent",
          body: "Spoken English or Spanish is transcribed, then parsed into amount, asset and recipient, so the person never has to fill in a form.",
        },
        {
          title: "Routing across chains, invisibly",
          body: "LI.FI resolves the swap and bridge path from whichever EVM chain the sender is on into Solana, so chain choice is not the user's problem.",
        },
        {
          title: "Voice out, not text out",
          body: "The recipient hears the message in their language from a claim link, which is the only part of the flow they actually need to understand.",
        },
      ],
      hard: [
        "Building a claim flow that requires no wallet, no seed phrase and no English from the recipient, the traditional failure point of crypto remittance.",
        "Disambiguating a spoken instruction that may not name a real recipient, and confirming before money moves.",
        "Making the receiving side genuinely useful to someone who cannot read the interface.",
      ],
    },
    shot: {
      src: "/shots/voz.webp",
      alt: "Voz interface showing the 'Speak. Send. Heard.' headline with wallet connection and history tabs.",
      caption: "Voz: speak to send, and hear it back in the recipient's language.",
    },
    preview: true,
    links: {
      live: "https://voz-three.vercel.app",
      liveLabel: "Try the flow",
      repo: "https://github.com/natureloved/Voz",
    },
    accent: "#ff8a65",
    category: "Product",
  },
  {
    id: "lighnib",
    slug: "lighnib",
    number: "06",
    name: "Lighnib",
    year: "2026",
    role: "Product & Lightning engineer",
    context: "Dakar Bitcoin Hack 2026. Submitted 20 Nov 2026.",
    headline: "Your wallet is the key. Lighnib it.",
    problem: (
      <>
        A Lagos market trader pays a supplier in cash or by transfer, and when money goes missing
        nobody can prove what was paid. Passwords get shared, receipts are screenshots, and a
        dispute is one person's word against another's. Lighnib makes the payment itself the proof:
        the wallet login carries the budget, every payment is bound to the purchase as a receipt, and
        a named mediator settles disputes from that receipt.
      </>
    ),
    does: [
      "Connect a Lightning wallet and the connection itself is the login, with a daily budget of ₦50,000 set in the wallet.",
      "Every payment is bound to the purchase as a verifiable receipt, explained by AI and spoken aloud in Pidgin.",
      "Disputes go to one named mediator, who settles from the bound receipt rather than from screenshots.",
    ],
    proof: [
      { value: "113", label: "unit and integration tests, green 21 Nov", href: "https://github.com/natureloved/Lighnib" },
      { value: "13", label: "live end-to-end checks pass", href: "https://github.com/natureloved/Lighnib" },
      { value: "₦50,000", label: "daily demo budget per merchant login" },
    ],
    tech: {
      stack: ["TypeScript", "Next.js 16", "NWC", "LNbits", "Lightning"],
      how: [
        {
          title: "The connection is the credential",
          body: "The Nostr Wallet Connect connection is the login, and its budget is the permission scope. Revoke the connection inside the wallet and spending from that login dies instantly.",
        },
        {
          title: "The receipt is the proof",
          body: "Every payment is bound to the purchase it pays for, so the receipt can be checked instead of trusted. The receipt is explained in plain language and spoken aloud in Pidgin.",
        },
        {
          title: "Test sats, labelled honestly",
          body: "The demo runs on Mutinynet test sats, and the naira rate is a dated snapshot rather than a live feed. There is no real-network payment evidence yet, and the page does not claim otherwise.",
        },
      ],
      hard: [
        "Enforcing a budget the wallet owns, when the wallet never reports its own budget back, so the app tracks spend itself.",
        "Making the supplier allowlist auditable, when the wallet enforces budget only and not payee.",
        "Keeping the demo honest about what is real: labelled test sats, a snapshot rate, and no claim of mainnet payments yet.",
      ],
    },
    shot: {
      src: "/shots/lighnib.webp",
      alt: "Lighnib home page: a dark card reading 'Lighnib, the login is the spending permission, your wallet is the key', with the trust problem explained below.",
      caption: "The Lighnib home page: the login is the spending permission.",
    },
    preview: false,
    links: {
      live: "https://lighnib.vercel.app/",
      liveLabel: "Open the demo",
      repo: "https://github.com/natureloved/Lighnib",
    },
    accent: "#eab308",
    category: "Product",
  },
  {
    id: "verdict",
    slug: "verdict",
    number: "07",
    name: "Verdict",
    year: "2026",
    role: "Smart contract & full-stack engineer",
    context: "Joint build with Jayanng (Johnson). I owned Track B, he owned Track A. Tari November Build Contest, submitted 30 Nov 2026.",
    headline: "Three bonded strangers rule. The loser pays.",
    problem: (
      <>
        When an escrow deal breaks, the money sits stuck while the two sides argue, and whoever
        holds it decides the outcome. Verdict hands the decision to three strangers picked at
        random, each bonded with their own money, who vote in secret. The court never touches the
        money: the escrow itself carries out the ruling.
      </>
    ),
    does: [
      "A payer and a payee lock funds in an escrow that names Verdict as its court at creation.",
      "Three jurors are drawn at random, each bonds 30,000 micro-Tari before they can sit, and they commit their votes in secret before revealing them.",
      "The ruling is executed by the escrow's own ownerless code, and the loser pays, including the jurors' fees.",
    ],
    proof: [
      { value: "485,000", label: "micro-Tari refunded in the first mainnet dispute, run by the team with test accounts" },
      { value: "5,000", label: "micro-Tari fee each of the three jurors claimed" },
      { value: "2", label: "escrow templates ship with the court built in: milestone and single-payment" },
    ],
    tech: {
      stack: ["Rust", "Tari", "Ootle", "TypeScript", "Sapient wallet"],
      how: [
        {
          title: "The court never touches the money",
          body: "The court issues a ruling, and the escrow's own ownerless code executes it. Its settlement method accepts calls from exactly one component: the court.",
        },
        {
          title: "Bonded, secret votes",
          body: "Jurors bond 30,000 micro-Tari before they can sit, then commit their vote before revealing it, so nobody can copy the first vote they see.",
        },
        {
          title: "Two escrows, one interface",
          body: "A milestone escrow and a single-payment escrow both implement the same two-method adapter and name the court at creation, so any escrow can ship with a court built in.",
        },
      ],
      hard: [
        "Making every settlement path conserve micro-Tari exactly, so a ruling can never create or destroy value.",
        "Fitting a full dispute, draw, commit, reveal, settle, into about five epochs on a chain where one epoch is about 20 minutes.",
        "Building the court as an adapter any escrow can adopt, instead of a court that only works with one escrow.",
      ],
    },
    shot: {
      src: "/shots/verdict.webp",
      alt: "Verdict home page: 'Three bonded strangers rule. The loser pays.', live on mainnet, with the settled first case file beside it.",
      caption: "Verdict, live on Tari mainnet: the first ruling, settled, beside the pitch.",
    },
    preview: true,
    links: {
      live: "https://verdict-tari.vercel.app/",
      liveLabel: "Open the court",
      repo: "https://github.com/Jayanng/verdict",
    },
    joint: true,
    accent: "#bcff2f",
    category: "Protocol",
  },
];

export const LAB: LabItem[] = [
  {
    id: "cynex",
    name: "Cynex",
    year: "2026",
    tagline:
      "Joint build with Jayanng (Johnson). I worked on the agent, the CLI, the verifier service and the web interface. A purpose-bound settlement vault for AI agents on NEAR. A human authorizes one exact payment, recipient, token, amount, evidence and budget, and the vault pays only that payment and refuses everything else, even from a compromised agent. 41 receipts verified on the test vault, each one checkable on chain.",
    stack: ["Rust", "NEAR", "TypeScript", "Intel TDX", "VRF"],
    short:
      "Payment vault for AI agents, on NEAR testnet. I worked on the agent, the CLI, the verifier service and the web interface.",
    proof: "41 receipts verified",
    proofHref: "https://cynex-nine.vercel.app",
    joint: true,
    preview: true,
    shot: {
      src: "/shots/cynex.webp",
      alt: "Cynex settlement vault interface for purpose-bound AI agent payments on NEAR.",
      caption: "Cynex on NEAR testnet.",
    },
    note: "NEAR testnet · Lane B",
    live: "https://cynex-nine.vercel.app",
    repo: "https://github.com/Jayanng/Cynex",
    category: "Protocol",
  },
  {
    id: "drawbound",
    name: "DrawBound",
    year: "2026",
    tagline:
      "Borrow against your Bitcoin without ever handing it over. A self-custodial credit protocol on Tachi signet where every draw, repay and unlock needs a fresh loan-health proof, and a draw pays out to your own key, never to a vault address nobody can spend from. 311 tests pass. Honest limits: the live fixture's DRAW is a proof-gated self-transfer, not lender credit, and live UNLOCK is unproven.",
    stack: ["TypeScript", "Next.js", "SatVM", "Tachi signet", "BIP-340"],
    proof: "311 tests",
    proofHref: "https://github.com/natureloved/DrawBound",
    note: "Tachi signet · live fixture",
    shot: {
      src: "/shots/drawbound.webp",
      alt: "DrawBound's vault terminal: a fixture rehearsal screen with connect, draw, repay and unlock controls.",
      caption: "The live vault terminal on Tachi signet. The site refuses framing, so this is a screenshot, not a preview.",
    },
    live: "https://drawbound-eight.vercel.app",
    repo: "https://github.com/natureloved/DrawBound",
    category: "Protocol",
  },
  {
    id: "verdict",
    name: "Verdict",
    year: "2026",
    tagline:
      "Joint build with Jayanng (Johnson). An escrow dispute court on Tari: three bonded strangers rule, and the loser pays.",
    short:
      "Escrow dispute court on Tari mainnet. The first dispute, run by the team with test accounts, ended in a refund.",
    stack: ["Rust", "Tari", "Ootle", "TypeScript", "Sapient wallet"],
    proof: "First ruling settled",
    proofHref: "https://verdict-tari.vercel.app/",
    joint: true,
    caseSlug: "verdict",
    live: "https://verdict-tari.vercel.app/",
    repo: "https://github.com/Jayanng/verdict",
    category: "Protocol",
  },
  {
    id: "elarsage",
    name: "ELARSAGE GADGETS",
    year: "2026",
    tagline:
      "A gadget shop for a real storefront in Computer Village, Ikeja. Guests browse and check out without an account, the order reaches the shop on WhatsApp, and a printable receipt with the device IMEI waits behind the admin.",
    stack: ["Next.js 16", "TypeScript", "Prisma", "Supabase"],
    short: "A gadget shop for a real storefront in Computer Village, Ikeja. Guests check out without an account.",
    note: "Client build · live shop",
    live: "https://elarsage-gadgets.vercel.app",
    category: "Product",
  },
];

export const LAB_CATEGORIES = ["All", "Product", "Protocol", "Agent", "Tooling"] as const;
export type LabCategory = (typeof LAB_CATEGORIES)[number];

/**
 * ELARSAGE GADGETS as a full case study. The repository is private, so the
 * live shop is the only public link. Every claim below is either visible on
 * that shop or already stated on this portfolio: guest checkout, WhatsApp
 * order handoff, and a printable IMEI receipt behind the admin. No revenue,
 * customer counts, or quotes are claimed.
 */
export const ELARSAGE: Flagship = {
  id: "elarsage",
  slug: "elarsage-gadgets",
  number: "00",
  name: "ELARSAGE GADGETS",
  year: "2026",
  role: "Client build, full-stack",
  context: "Live client build for a real gadget shop in Computer Village, Ikeja. Real shop, real customers.",
  headline: "A gadget shop guests can check out of, without creating an account.",
  problem: (
    <>
      ELARSAGE GADGETS is a real storefront in Computer Village, Ikeja. The shop already
      talks to buyers on WhatsApp, and a customer who will not create an account still
      needs to browse a device, leave delivery details, and have the shop confirm the
      order. The brief was a live catalogue, guest checkout, an order that reaches the
      shop on WhatsApp, and a receipt the shop can check, including the device IMEI
      behind the admin.
    </>
  ),
  does: [
    "Guests browse phones, laptops, tablets and accessories and check out without creating an account.",
    "The cart does not charge a card. Checkout asks where to deliver, and the shop confirms the order and arranges payment on WhatsApp.",
    "A printable receipt with the device IMEI waits behind the admin, so the shop can match a handset to the sale.",
  ],
  proof: [
    { value: "Guest", label: "checkout, no account required" },
    { value: "WhatsApp", label: "orders reach the shop for confirmation" },
    { value: "IMEI", label: "printable receipt behind the admin" },
  ],
  tech: {
    stack: ["Next.js 16", "TypeScript", "Prisma", "Supabase"],
    how: [
      {
        title: "Guest checkout is the default",
        body: "A customer can finish an order without registering. The shop already talks to buyers on WhatsApp, so the site collects what the shop needs to confirm delivery and then hands the conversation there.",
      },
      {
        title: "Nothing is charged on the site",
        body: "The cart states that payment is arranged on WhatsApp. That matches how the storefront already sells: confirm the device, confirm the price, then take payment.",
      },
      {
        title: "The IMEI receipt is for the shop",
        body: "After the sale, the admin can print a receipt that carries the device IMEI. That is the shop's record, not a public page.",
      },
    ],
    hard: [
      "Keeping checkout finishable for a guest on a phone, without an account wall in front of a purchase.",
      "Handing the order to WhatsApp without pretending the site itself takes payment.",
      "Recording the IMEI on a receipt the shop can print, while the public catalogue stays a catalogue.",
    ],
  },
  shot: {
    src: "/shots/elarsage.webp",
    alt: "ELARSAGE GADGETS storefront: Latest tech. Best prices. Browse gadgets or order on WhatsApp.",
    caption: "The live shop: browse the listings, then send the order to WhatsApp.",
  },
  preview: true,
  links: {
    live: "https://elarsage-gadgets.vercel.app",
    liveLabel: "Open the shop",
  },
  accent: "#2c513b",
  category: "Product",
};

export const CASE_STUDIES: Flagship[] = [ELARSAGE, ...FLAGSHIPS];

export function caseBySlug(slug: string): Flagship | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}

export function caseHref(project: { slug: string }): string {
  return `/work/${project.slug}`;
}

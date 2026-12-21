import type { ReactNode } from "react";
import { Gloss } from "@/components/ui";

export interface Proof {
  value: string;
  label: string;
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
  shot: { src: string; alt: string; caption: string };
  links: { live?: string; liveLabel?: string; repo?: string };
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
  /** A joint build: the tagline names the partner, the badge flags it. */
  joint?: boolean;
  /** One-sentence line. Kept for the resume and the ELARSAGE callout. */
  short?: string;
}

export const FLAGSHIPS: Flagship[] = [
  {
    id: "drawbound",
    number: "01",
    name: "DrawBound",
    year: "2026",
    role: "Protocol & full-stack engineer",
    context: "Self-initiated. The most technically demanding build in this list.",
    headline: "Borrow against your Bitcoin without ever handing it over.",
    problem: (
      <>
        Lending against crypto normally means handing your Bitcoin to a contract and trusting it.
        If the contract is wrong, or the price feed behind it goes stale,{" "}
        <Gloss term="Collateral">collateral</Gloss> can be taken while the loan is still healthy.
        DrawBound re-checks the proof of health on every action, and there is always a way out.
      </>
    ),
    does: [
      "You lock Bitcoin into a vault that stays under your control. No company holds it.",
      "Every borrow, repay and withdrawal needs a fresh loan-health proof. Stale or unhealthy evidence means no new borrowing.",
      "Repaying and withdrawing stay open even when a draw is frozen, and the same request can never execute twice.",
      "A draw pays out to your own key, never to a vault address nobody can spend from.",
    ],
    proof: [
      { value: "225", label: "unit and integration tests" },
      { value: "5", label: "verification scripts: typecheck, lint, test, build, end-to-end smoke" },
      { value: "0", label: "custodians between you and your Bitcoin" },
    ],
    tech: {
      stack: ["TypeScript", "Next.js", "SatVM", "Tachi signet", "BIP-340", "HAT/RIP"],
      how: [
        {
          title: "The session never leaves your device",
          body: "The browser generates a throwaway Schnorr keypair. The private key is never sent anywhere; the server only ever sees a public key, a session token, and a signature it can verify.",
        },
        {
          title: "A signed, canonical message per action",
          body: "Every draw, repay and unlock signs a fixed-format string: position, vault, action, amount and nonce, so the server can verify intent without ever holding a key that could move funds.",
        },
        {
          title: "The covenant is re-evaluated every time",
          body: "A HAT/RIP-shaped loan-health proof authorises each credit transition. Unhealthy or stale evidence freezes new draws while repayment and the unilateral exit path stay open.",
        },
      ],
      hard: [
        "Reconciling asynchronous block confirmation between SatVM execution and Bitcoin signet settlement.",
        "Making signed requests safely replayable: an idempotency fingerprint of position, action, amount and nonce, so old signatures are permanently stale after use.",
        "Keeping the session honest about what it proves: it authenticates the browser session, while actual vault ownership is enforced at the chain level in live mode.",
      ],
    },
    shot: {
      src: "/shots/drawbound.webp",
      alt: "DrawBound's vault terminal: a fixture rehearsal screen with connect, draw, repay and unlock controls.",
      caption: "The live vault terminal on Tachi signet, the actual self-custodial session flow.",
    },
    links: {
      live: "https://drawbound-eight.vercel.app/vault",
      liveLabel: "Open the vault terminal",
      repo: "https://github.com/natureloved/DrawBound",
    },
    accent: "#00f076",
    category: "Protocol",
  },
  {
    id: "acadex",
    number: "02",
    name: "Acadex",
    year: "2026",
    role: "Product & full-stack engineer",
    context:
      "Lagos State University. Built around a problem I watched happen, not one I was handed.",
    headline: "A university exam calendar that can't quietly go out of date.",
    problem: (
      <>
        LASU publishes its approved calendar as one static page. When the 2025/2026 session was
        extended by a week, the correction went out in separate news posts, so students had to
        reconcile a stale page against a rumour. Acadex makes the calendar the thing that changes, and
        shows exactly what changed.
      </>
    ),
    does: [
      "One searchable calendar for sessions, semesters, exams, registration and breaks, with the registry that creates them.",
      "Every date change leaves a permanent revision trail: badged as rescheduled, with a before/after diff.",
      "Separate admin, staff and student roles, re-checked against the database on every request, plus reminders a week and a day before each event.",
    ],
    proof: [
      { value: "2025/26 + 2026/27", label: "real seeded sessions, not lorem ipsum" },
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
        "Keeping provisional data honest: the 2026/2027 session dates are explicitly marked provisional in-app because public sources conflict, and the seed provenance is documented in the repo.",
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
    number: "04",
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
      { value: "113", label: "unit and integration tests, green 21 Nov" },
      { value: "13", label: "live end-to-end checks pass" },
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
    number: "05",
    name: "Verdict",
    year: "2026",
    role: "Smart contract & full-stack engineer",
    context: "Joint build with Jayaang (Johnson). I owned Track B, he owned Track A. Tari November Build Contest, submitted 30 Nov 2026.",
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
      { value: "485,000", label: "micro-Tari refunded to the payer in the first mainnet dispute" },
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
    links: {
      live: "https://verdict-tari.vercel.app/",
      liveLabel: "Open the court",
      repo: "https://github.com/Jayanng/verdict",
    },
    accent: "#bcff2f",
    category: "Protocol",
  },
];

export const LAB: LabItem[] = [
  {
    id: "satsloom",
    name: "SatsLoom",
    year: "2026",
    tagline:
      "A merchant payment product on Bitcoin signet that issues real BOLT11 invoices on its own Lightning node and credits a payment only when the node reveals a preimage that hashes to the invoice's payment hash. Live mode, pushed 2 Dec, splits real invoices from simulation-only routes and lets a customer connect their own Xverse or UniSat wallet, with keys staying in the wallet. 179 tests pass.",
    stack: ["TypeScript", "Fastify", "LND", "Lightning", "Tachi signet", "Xverse"],
    proof: "179 tests, live mode",
    note: "Live mode · 179 tests · signet",
    repo: "https://github.com/natureloved/SatsLoom",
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
  {
    id: "cynex",
    name: "Cynex",
    year: "2026",
    tagline:
      "Joint build with Jayaang (Johnson). I owned Lane B, he owned Lane A. A purpose-bound settlement vault for AI agents on NEAR. A human authorizes one exact payment, recipient, token, amount, evidence and budget, and the vault pays only that payment and refuses everything else, even from a compromised agent. 41 receipts verified on the test vault, each one checkable on chain.",
    stack: ["Rust", "NEAR", "TypeScript", "Intel TDX", "VRF"],
    proof: "41 receipts verified",
    joint: true,
    note: "NEAR testnet · Lane B",
    live: "https://cynex-nine.vercel.app",
    repo: "https://github.com/Jayanng/Cynex",
    category: "Protocol",
  },
  {
    id: "nutcheck",
    name: "NutCheck",
    year: "2026",
    tagline:
      "Joint build with Johnson (Jayaang). The pre-flight check for Cashu ecash. Paste a token and get a report of what can be verified before your wallet swaps it, with the limits printed on the label. 293 tests pass, and a real residue collision it catches is filed as cashu.me issue 629.",
    stack: ["TypeScript", "Cashu", "Node"],
    proof: "293 tests",
    joint: true,
    note: "Nut November 2026 · submitted, winners pending",
    live: "https://nutcheck.vercel.app",
    repo: "https://github.com/Jayanng/nutcheck",
    category: "Tooling",
  },
];

export const LAB_CATEGORIES = ["All", "Product", "Protocol", "Agent", "Tooling"] as const;
export type LabCategory = (typeof LAB_CATEGORIES)[number];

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
   * invented. Only the three featured entries have one; the rest are
   * compact list rows.
   */
  proof?: string;
  /** A joint build: the tagline names the partner, the badge flags it. */
  joint?: boolean;
  /** One-sentence line for the compact list. Featured entries use tagline. */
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
    id: "pegwatch",
    number: "03",
    name: "PegWatch",
    year: "2026",
    role: "Systems & agent engineering",
    context: "Built for the Runtime Hackathon, September 2026.",
    headline: "An agent that keeps watch over the hours when the price feeds fall asleep.",
    problem: (
      <>
        <Gloss term="Tokenised">Tokenised</Gloss> stocks, NVIDIA, Tesla and Apple as tokens, trade
        around the clock. But the official price feeds on Base run Monday to Friday: they hold
        Friday's close all weekend. That is roughly 65 hours a week with no trustworthy value, and
        Base's own docs warn never to settle against a frozen feed. A human asleep at 3am Saturday is
        not a risk control. An <Gloss term="Agent">agent</Gloss> with a budget is.
      </>
    ),
    does: [
      "Reads the live market price, the official feed and the timestamp on it, every 60 seconds.",
      "Decides whether the drift from Friday's close is a normal weekend gap or something abnormal.",
      "Acts only within hard limits, a maximum amount, a cool-down, and an overall allowance, and writes two sentences of plain-English reasoning.",
    ],
    proof: [
      { value: "65.5h", label: "of unmonitored market every weekend" },
      { value: "2", label: "consecutive breaches needed before acting, to ignore single-block noise" },
      { value: "3", label: "risk tiers: weekday ±1.2%, overnight ±2.0%, weekend ±3.0%" },
    ],
    tech: {
      stack: ["TypeScript", "Base", "Aerodrome", "Chainlink", "viem"],
      how: [
        {
          title: "Two prices, one comparison",
          body: "Live DEX price from the Aerodrome pool versus the Chainlink reference and its last-updated timestamp. The gap between them is the signal.",
        },
        {
          title: "Time-aware risk thresholds",
          body: "The same deviation means something different on a Tuesday afternoon and at 4am on Sunday, so the acceptable band changes with the market regime.",
        },
        {
          title: "Delegated authority with a ceiling",
          body: "The agent holds a real wallet with a hard maximum notional, a cool-down, and an allowance, pre-approved limits rather than open-ended permission.",
        },
      ],
      hard: [
        "Distinguishing a benign weekend gap from abnormal drift, instead of firing on every price blip.",
        "Correctly detecting a stale feed rather than treating a frozen value as a real price.",
        "Making an autonomous agent that can move money legible to a human reviewing the decision afterwards.",
      ],
    },
    shot: {
      src: "/shots/pegwatch.webp",
      alt: "PegWatch landing page with the headline 'The peg breaks at 3AM. Your agent is already selling.'",
      caption: "PegWatch: the weekend gap, the risk tiers, and the agent's reasoning.",
    },
    links: {
      live: "https://pegwatch-neon.vercel.app",
      liveLabel: "Open the dashboard",
      repo: "https://github.com/natureloved/PegWatch",
    },
    accent: "#c5a7ff",
    category: "Agent",
  },
  {
    id: "voz",
    number: "04",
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
    id: "tipwall",
    number: "05",
    name: "TipWall",
    year: "2026",
    role: "Product engineer",
    context: "Nimiq Mini Apps Competition.",
    headline: "A support wall that pays the creator in full, in the currencies people actually hold.",
    problem: (
      <>
        Tip jars exist everywhere and consistently take a cut, or impose a withdrawal threshold
        that leaves small amounts stranded. On mobile, the friction is worse: the payment is
        supposed to be the easy part, yet it is the step where people give up. A creator should
        be able to put a single link somewhere and have every unit of support land with them
        directly.
      </>
    ),
    does: [
      "A visitor leaves a short note with a tip, paid in NIM or through Nimiq Pay, and the creator receives the whole amount.",
      "No platform cut, and no minimum balance to withdraw before the money is usable.",
      "The wall reads in ten languages, so the page does not assume English.",
    ],
    proof: [
      { value: "10", label: "languages the wall renders in" },
      { value: "0%", label: "platform cut on a tip" },
      { value: "0", label: "withdrawal threshold before funds are usable" },
    ],
    tech: {
      stack: ["Nimiq Pay", "Ed25519", "TypeScript"],
      how: [
        {
          title: "Direct payment, no escrow",
          body: "Payment goes straight to the creator's address. Nothing is held, so there is no governance question about who controls the funds or when they are released.",
        },
        {
          title: "Nimiq Pay checkout",
          body: "Nimiq Pay handles the wallet step inside the Nimiq app, which keeps the flow on mobile where the support actually happens.",
        },
        {
          title: "Localisation as a first-class concern",
          body: "Ten languages are shipped as part of the product rather than machine-translated labels, because the audience for a support wall is not an English-speaking one by default.",
        },
      ],
      hard: [
        "Signing disputes on a wall where every entry is public and the payment must match the note that accompanies it.",
        "Keeping the mobile checkout to a single step inside a host app the developer does not control.",
        "Presenting a payment surface that feels as light as a social post while still being a real transaction.",
      ],
    },
    shot: {
      src: "/shots/tipwall.webp",
      alt: "TipWall support wall showing tips and the payment form.",
      caption: "TipWall: a support wall where the whole tip reaches the creator.",
    },
    links: {
      live: "https://tipwall.vercel.app",
      liveLabel: "Open the wall",
      repo: "https://github.com/natureloved/TipWall",
    },
    accent: "#f4a259",
    category: "Product",
  },
  {
    id: "lighnib",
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
    number: "07",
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
    id: "proof-of-rest",
    name: "Proof of Rest",
    year: "2026",
    tagline:
      "Lock a stake to start a work session. Stop on time and reclaim it; run over and lose part. The cool-down is enforced by the contract.",
    stack: ["Solidity", "Monad"],
    short: "Lock a stake to start a work session. Stop on time and reclaim it, run over and lose part.",
    note: "Monad Playground",
    live: "https://proof-of-rest.vercel.app",
    repo: "https://github.com/natureloved/Proof-of-Rest",
    category: "Protocol",
  },
  {
    id: "staxiq",
    name: "Staxiq",
    year: "2026",
    tagline:
      "Where should your Bitcoin sit? A yield view for Bitcoin DeFi on Stacks, scored by an open rubric that admits when its numbers disagree with DefiLlama.",
    stack: ["Clarity", "Stacks"],
    short: "Where should your Bitcoin sit? A yield view for Bitcoin DeFi on Stacks, scored by an open rubric.",
    live: "https://staxiq.vercel.app",
    repo: "https://github.com/natureloved/Staxiq",
    category: "Product",
  },
  {
    id: "expatship",
    name: "ExpatShip",
    year: "2026",
    tagline:
      "Cross-border shipping for people moving country: instant duty-inclusive quote, generated customs invoice, live route map. It labels what is computed and what is sample data.",
    stack: ["React", "Vite", "Supabase"],
    short: "Cross-border shipping for people moving country: instant duty-inclusive quote and live route map.",
    live: "https://expatship.vercel.app",
    repo: "https://github.com/natureloved/ExpatShip",
    category: "Product",
  },
  {
    id: "deadman-vault",
    name: "Deadman Vault",
    year: "2026",
    tagline:
      "A proof-of-life treasury. Check in on schedule and your funds stay put; stop and they move to the people you chose.",
    stack: ["Stacks", "Clarity"],
    short: "A proof-of-life treasury. Check in on schedule and your funds stay put.",
    live: "https://deadman-vault-eta.vercel.app",
    repo: "https://github.com/natureloved/DeadMan-Vault",
    category: "Protocol",
  },
  {
    id: "hashpilot",
    name: "HashPilot",
    year: "2026",
    tagline:
      "A mining terminal that reads chain state and gives a straight answer: claim now, or wait. Plus a three-move playbook for your risk profile.",
    stack: ["Next.js", "Avalanche"],
    short: "A mining terminal that reads chain state and gives a straight answer: claim now, or wait.",
    live: "https://hashpilot-taupe.vercel.app",
    repo: "https://github.com/natureloved/HashPilot",
    category: "Tooling",
  },
  {
    id: "tonpilot",
    name: "TonPilot",
    year: "2026",
    tagline:
      "A Telegram bot where you describe what you want done with your wallet in plain language, and it does it. No dashboard, no dApp.",
    stack: ["TypeScript", "TON"],
    short: "A Telegram bot where you describe what you want done with your wallet in plain language.",
    live: "https://tonpilot.vercel.app",
    repo: "https://github.com/natureloved/TonPilot",
    category: "Agent",
  },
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
    id: "stashflow",
    name: "StashFlow",
    year: "2026",
    tagline:
      "Goal-based savings where the goal is the point: name an amount, watch it fill up, earn yield the whole time.",
    stack: ["Next.js 16", "LI.FI"],
    short: "Goal-based savings where the goal is the point: name an amount, watch it fill up.",
    live: "https://stashflow-two.vercel.app",
    repo: "https://github.com/natureloved/StashFlow",
    category: "Product",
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

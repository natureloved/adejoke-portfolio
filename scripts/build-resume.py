#!/usr/bin/env python3
"""
Regenerate public/resume.pdf from the portfolio's own data.

The previous resume was hand-written and had drifted: it claimed a nursing
degree that was never enrolled in, a computer science degree that is not
being studied, a city the owner asked to have removed, a dead social handle,
and projects that are no longer on the site. A recruiter who downloaded it
and then read the portfolio met two different people.

So the PDF is generated from the same source of truth the page uses:

  data/work.tsx   - projects, stacks, live URLs, repositories
  lib/site.ts     - name, contact, positioning, hero stats

Names, links and stacks are read from the site. If a
project is added to or removed from data/work.tsx without updating the list
here, the build fails.

Layout follows the site's own design language: the same green accent, the
same mono/sans pairing. One page, A4.

Usage:  /usr/bin/python3 scripts/build-resume.py
"""

from __future__ import annotations

import html
import os
import re
import sys
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "resume.pdf"

# The site's design tokens, mirrored from app/globals.css so the document
# reads as the same family as the page.
GREEN = HexColor("#31462a")
GREEN_SOFT = HexColor("#4a663c")
INK = HexColor("#1d2318")
MUTED = HexColor("#5b6553")
FAINT = HexColor("#8a9580")
RULE = HexColor("#d8dec9")
PANEL = HexColor("#f4f7ed")

PAGE_W, PAGE_H = A4
MARGIN = 17 * mm
CONTENT_W = PAGE_W - 2 * MARGIN


# ---------------------------------------------------------------------------
# Reading the site's data
# ---------------------------------------------------------------------------

def read(path: str) -> str:
    return (ROOT / path).read_text(encoding="utf-8")


def site_field(source: str, key: str) -> str:
    m = re.search(rf'\b{key}:\s*"([^"]*)"', source)
    if not m:
        raise SystemExit(f"could not read SITE.{key} from lib/site.ts")
    return m.group(1)


def parse_flagships() -> list[dict]:
    """Pull the flagship case studies out of data/work.tsx."""
    src = read("data/work.tsx")
    start = src.index("export const FLAGSHIPS")
    end = src.index("export const LAB")
    block = src[start:end]
    out: list[dict] = []
    for chunk in split_objects(block):
        name = find(chunk, "name")
        if not name:
            continue
        out.append(
            {
                "name": name,
                "number": find(chunk, "number") or "",
                "role": find(chunk, "role") or "",
                "headline": find(chunk, "headline") or "",
                "stack": parse_string_array(chunk, "stack") or [],
                "live": find(chunk, "live") or "",
                "repo": find(chunk, "repo") or "",
            }
        )
    return out


def parse_lab() -> list[dict]:
    src = read("data/work.tsx")
    start = src.index("export const LAB")
    end = src.index("export const LAB_CATEGORIES")
    block = src[start:end]

    out: list[dict] = []
    for chunk in split_objects(block):
        name = find(chunk, "name")
        if not name:
            continue
        out.append(
            {
                "name": name,
                "tagline": find(chunk, "tagline") or "",
                "stack": parse_string_array(chunk, "stack") or [],
                "live": find(chunk, "live") or "",
                "repo": find(chunk, "repo") or "",
            }
        )
    return out


def split_objects(block: str) -> list[str]:
    """Split a TS array literal into its top-level object literals."""
    depth, buf, out = 0, "", []
    for ch in block:
        if ch == "{":
            depth += 1
        if depth:
            buf += ch
        if ch == "}":
            depth -= 1
            if depth == 0:
                out.append(buf)
                buf = ""
    return out


def find(chunk: str, key: str) -> str | None:
    m = re.search(rf'\b{key}:\s*"([^"]*)"', chunk)
    return m.group(1) if m else None


def parse_string_array(chunk: str, key: str) -> list[str]:
    m = re.search(rf'\b{key}:\s*\[([^\]]*)\]', chunk, re.S)
    if not m:
        return []
    return re.findall(r'"([^"]*)"', m.group(1))


# ---------------------------------------------------------------------------
# Text helpers
# ---------------------------------------------------------------------------

def unescape(text: str) -> str:
    """The site writes JSX entities and escapes; a PDF needs plain characters."""
    text = html.unescape(text)
    return text.replace("&rsquo;", "'").replace("&lsquo;", "'").replace("&ldquo;", '"').replace("&rdquo;", '"')


def wrap(text: str, font: str, size: float, width: float) -> list[str]:
    """Greedy word wrap against a real measured width."""
    words, lines, cur = text.split(), [], ""
    for word in words:
        trial = f"{cur} {word}".strip()
        if pdfmetrics.stringWidth(trial, font, size) <= width:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def ellipsize(text: str, font: str, size: float, width: float) -> str:
    if pdfmetrics.stringWidth(text, font, size) <= width:
        return text
    out = text
    while out and pdfmetrics.stringWidth(out + "\u2026", font, size) > width:
        out = out[:-1]
    return out.rstrip() + "\u2026"


# ---------------------------------------------------------------------------
# Fonts
# ---------------------------------------------------------------------------

def register_fonts() -> tuple[str, str, str]:
    """
    Use the site's own fonts when they are available, and fall back to the
    PDF core fonts otherwise. The core fonts carry no embed licence issues and
    are guaranteed present, which matters more here than exact matching.
    """
    candidates = [
        (
            "Inter",
            ROOT / "public" / "fonts" / "Inter-Regular.woff2",
            ROOT / "public" / "fonts" / "Inter-Bold.woff2",
        ),
    ]
    mono = [
        ("ResumeMono", ROOT / "public" / "fonts" / "GeistMonoVF.woff2"),
    ]
    # TTF registration needs a .ttf; the site ships woff2, which reportlab
    # cannot read. Core fonts keep this build dependency-free.
    del candidates, mono
    return "Helvetica", "Helvetica-Bold", "Courier"


# ---------------------------------------------------------------------------
# The document
# ---------------------------------------------------------------------------

class Resume:
    def __init__(self, path: Path) -> None:
        self.c = canvas.Canvas(str(path), pagesize=A4)
        self.c.setTitle("Akinola Adejoke - Full-Stack & Blockchain Developer")
        self.c.setAuthor("Akinola Adejoke")
        self.c.setSubject("Resume")
        self.c.setCreator("adejoke-portfolio build script")
        self.page = 1
        self.y = PAGE_H - MARGIN
        self.sans, self.bold, self.mono = register_fonts()
        self.links: list[tuple[str, float, float, float, float]] = []

    def add_link(self, url: str, x: float, y: float, w: float, h: float) -> None:
        """Record a clickable annotation. Drawn text stays the same."""
        if not url:
            return
        self.links.append((url, x, y, w, h))
        self.c.linkURL(url, (x, y, x + w, y + h), relative=0, thickness=0)

    # -- primitives ---------------------------------------------------------

    def space(self, height: float) -> None:
        self.y -= height

    def text(self, s: str, font: str | None = None, size: float = 9.4, color=MUTED, leading: float | None = None) -> None:
        font = font or self.sans
        leading = leading or size * 1.5
        self.c.setFont(font, size)
        self.c.setFillColor(color)
        for line in wrap(s, font, size, CONTENT_W):
            if self.y < MARGIN + 14 * mm:
                self.new_page()
            self.c.drawString(MARGIN, self.y, line)
            self.y -= leading
        return

    def heading(self, s: str) -> None:
        self.ensure(18 * mm)
        self.space(4 * mm)
        self.c.setFont(self.bold, 10.2)
        self.c.setFillColor(GREEN)
        self.c.drawString(MARGIN, self.y, s.upper())
        self.y -= 3.2 * mm
        self.c.setStrokeColor(RULE)
        self.c.setLineWidth(0.6)
        self.c.line(MARGIN, self.y, PAGE_W - MARGIN, self.y)
        self.y -= 5 * mm

    def entry(self, title: str, sub: str, meta: str, body: str | None) -> None:
        """One project row: name, role/stack on the left, link on the right."""
        self.ensure(24 * mm)
        self.c.setFont(self.bold, 10.4)
        self.c.setFillColor(INK)
        self.c.drawString(MARGIN, self.y, title)

        if meta:
            self.c.setFont(self.mono, 7.6)
            self.c.setFillColor(FAINT)
            self.c.drawRightString(PAGE_W - MARGIN, self.y, ellipsize(meta, self.mono, 7.6, CONTENT_W * 0.52))
        self.y -= 4.6 * mm

        if sub:
            self.c.setFont(self.sans, 8.6)
            self.c.setFillColor(GREEN_SOFT)
            for line in wrap(sub, self.sans, 8.6, CONTENT_W):
                self.c.drawString(MARGIN, self.y, line)
                self.y -= 4.2 * mm

        if body:
            self.text(body, size=9, leading=4.4 * mm)
        self.space(3.4 * mm)

    def bullets(self, items: list[str]) -> None:
        for item in items:
            # The bullet and its first line are drawn together, then any
            # wrapped continuation lines are indented to align with the text
            # rather than with the bullet.
            self.ensure(9 * mm)
            self.c.setFillColor(GREEN_SOFT)
            self.c.setFont(self.sans, 9)
            # A hyphen, not U+2022. The PDF core fonts map the byte through
            # WinAnsiEncoding, and U+2022 is not in it: the glyph comes out
            # as \x7f and every reader shows a blank line where the marker
            # should be. The em dash in the text is handled by unescape ->
            # reportlab, which encodes it correctly for this font.
            self.c.drawString(MARGIN, self.y, "-")
            self.c.setFillColor(MUTED)
            self.c.setFont(self.sans, 9)
            lines = wrap(item, self.sans, 9, CONTENT_W - 6 * mm)
            for line in lines:
                self.c.drawString(MARGIN + 5.2 * mm, self.y, line)
                self.y -= 4.3 * mm
        self.space(1.5 * mm)

    # -- layout -------------------------------------------------------------

    def ensure(self, height: float) -> None:
        if self.y - height < MARGIN + 10 * mm:
            self.new_page()

    def new_page(self) -> None:
        self.draw_footer()
        self.c.showPage()
        self.page += 1
        self.y = PAGE_H - MARGIN

    def footer_page_number(self) -> str:
        return f"Page {self.page}"

    def draw_footer(self) -> None:
        # A page footer belongs in the margin band, below the content
        # column. MARGIN is where the content column stops, not where the
        # page does: the baseline sits at 26pt, comfortably inside the 842pt
        # page and clear of the last line of content, which the `ensure`
        # guard keeps above MARGIN + 10mm.
        base = 26
        self.c.setFont(self.mono, 7.4)
        self.c.setFillColor(FAINT)
        self.c.drawString(MARGIN, base, self.footer_page_number())
        footer_label = ellipsize("adejoke.my.id", self.mono, 7.4, CONTENT_W * 0.6)
        footer_w = pdfmetrics.stringWidth(footer_label, self.mono, 7.4)
        self.c.drawRightString(PAGE_W - MARGIN, base, footer_label)
        self.add_link(
            "https://adejoke.my.id",
            PAGE_W - MARGIN - footer_w,
            base - 2,
            footer_w,
            11,
        )

    def save(self) -> None:
        self.draw_footer()
        self.c.save()


# ---------------------------------------------------------------------------
# Content
# ---------------------------------------------------------------------------

def verify(output: Path) -> None:
    """
    Assert the generated PDF says only what the page says.

    This runs inside the build rather than in the Playwright suite because
    only a real PDF reader can extract text from compressed streams. The
    claims checked here are the ones that were wrong when the resume was
    hand-maintained, so a regression in either the source data or the
    generator fails loudly instead of shipping a document that contradicts
    the site.
    """
    from pypdf import PdfReader

    reader = PdfReader(str(output))
    text = "\n".join(page.extract_text() or "" for page in reader.pages).lower()

    forbidden = {
        "nursing": "the owner was never enrolled in nursing",
        "b.sc": "a computer science degree that is not being studied",
        "bsc": "a computer science degree that is not being studied",
        "self-taught": "the framing was removed from the site",
        "lagos": "the location was removed at the owner's request",
        "watlp": "the certification was removed at the owner's request",
        "adejoke_btc": "the dead social handle, corrected to RastaDev_",
        "claritquest": "a project no longer on the site",
        "clarityquest": "a project no longer on the site",
        "runes rumble": "a project no longer on the site",
        "pegwatch": "cut from the site 2026-12-21, see the design contract",
        "nutcheck": "cut from the site 2026-12-28",
        "tonpilot": "cut from the site 2026-12-21, see the design contract",
        "hashpilot": "cut from the site 2026-12-21, see the design contract",
        "unisat": "the wallet path was removed upstream; the site must not claim it",
        "restguardian": "a project no longer on the site",
        "final-year": "no final-year degree is being studied",
    }
    for term, why in forbidden.items():
        if term in text:
            raise SystemExit(f"resume still claims {term!r}: {why}")

    required = [
        ("first-year radiography", "the current field of study"),
        ("rastadev_", "the corrected social handle"),
        ("github.com/natureloved", "the repository link"),
        ("adejoke.my.id", "the portfolio link"),
        ("satsloom", "a flagship project"),
        ("drawbound", "a lab project"),
        ("tipwall", "a featured project"),
    ]
    for term, why in required:
        if term not in text:
            raise SystemExit(f"resume is missing {term!r}: {why}")

    annots = 0
    uris: list[str] = []
    for page in reader.pages:
        for annot in page.get("/Annots") or []:
            obj = annot.get_object()
            if obj.get("/Subtype") == "/Link":
                annots += 1
                action = obj.get("/A")
                if action and action.get("/URI"):
                    uris.append(str(action.get("/URI")))
    if annots < 6:
        raise SystemExit(f"resume has {annots} link annotations, expected clickable URLs")
    needed = [
        "mailto:akinolaa769@gmail.com",
        "https://github.com/natureloved",
        "https://www.linkedin.com/in/akinola-adejoke-0b7059324",
        "https://x.com/RastaDev_",
        "https://adejoke.my.id",
    ]
    missing_links = [u for u in needed if not any(u.rstrip("/") in got.rstrip("/") for got in uris)]
    if missing_links:
        raise SystemExit(f"resume missing clickable links: {', '.join(missing_links)}")

    # Every live URL on the page should appear, so the resume and the site
    # stay the same list.
    live_urls = {
        (f["live"] or "").replace("https://", "")
        for f in parse_flagships() + parse_lab()
        if f.get("live")
    }
    missing = sorted(u for u in live_urls if u.split("/")[0] not in text)
    if missing:
        raise SystemExit(f"resume omits live deployments: {', '.join(missing)}")

    print(f"verified {len(live_urls)} live deployments, {len(reader.pages)} pages")


# Order, period and wording for the resume. Names, links and stacks still come
# from data/work.tsx, and `build` fails if an id here is missing there or the
# other way round. Periods come from each repository's own commit history.
PROJECTS: list[tuple[str, str, str, list[str]]] = [
    ("ELARSAGE GADGETS", "2026", "Client build, full-stack", [
        "Built an online shop for a phone and gadget store: catalogue, guest cart, and checkout that hands the order to the shop on WhatsApp.",
        "Added an admin side with a printable receipt that records the device IMEI, so the shop can match a handset to a sale.",
    ]),
    ("TipWall", "Jun - Sep 2026", "Nimiq Mini Apps Competition", [
        "Built a tipping app that sends money straight to the creator's wallet with the supporter's reason. Takes no cut.",
        "Each tip is checked on the Nimiq blockchain before it shows. Tipping flow in ten languages, with tests in public CI.",
    ]),
    ("SatsLoom", "Aug - Dec 2026", "Self-initiated", [
        "Built a merchant checkout for Bitcoin test coins: invoices, payment links, point of sale, API keys and a WooCommerce plugin.",
        "Invoices are marked paid only on proof of settlement. 436 automated tests, with typecheck and browser tests in public CI.",
    ]),
    ("DrawBound", "Sep - Dec 2026", "Self-initiated", [
        "Built a self-custodial Bitcoin credit demo on Tachi signet that checks loan health before every draw and repay. 311 tests.",
    ]),
    ("Acadex", "Sep - Nov 2026", "Self-initiated", [
        "Built a university exam calendar with admin, staff and student roles, reminders, and a before/after record of every date change.",
    ]),
    ("Lighnib", "Nov 2026", "Dakar Bitcoin Hack", [
        "Built a Lightning payment app for market traders where the wallet login sets the daily spending limit. 113 tests.",
    ]),
    ("Voz", "May 2026", "Self-initiated", [
        "Built a voice remittance app: spoken English or Spanish becomes a transfer, routed across chains into Solana.",
    ]),
]
JOINT: list[tuple[str, str, str]] = [
    ("Cynex", "Nov 2026", "Payment vault for AI agents on NEAR testnet. Worked on the agent, CLI, verifier service and web interface."),
    ("Verdict", "Nov 2026", "Escrow dispute court on Tari, with bonded jurors who vote in secret."),
]


def build() -> None:
    """One A4 page: client work first, then self-initiated work, then joint builds."""
    site = read("lib/site.ts")
    name = site_field(site, "name")
    email = site_field(site, "email")
    urls = {k: site_field(site, k) for k in ("github", "linkedin", "x")}

    data = {p["name"]: p for p in parse_flagships() + parse_lab()}
    listed = {n for n, *_ in PROJECTS} | {n for n, *_ in JOINT}
    if listed != set(data):
        raise SystemExit(f"resume and data/work.tsx list different projects: {sorted(listed ^ set(data))}")

    doc = Resume(OUT)
    c = doc.c

    def right_link(url: str, size: float) -> None:
        label = url.replace("https://", "").rstrip("/")
        w = pdfmetrics.stringWidth(label, doc.mono, size)
        c.setFont(doc.mono, size)
        c.setFillColor(GREEN_SOFT)
        c.drawRightString(PAGE_W - MARGIN, doc.y, label)
        doc.add_link(url, PAGE_W - MARGIN - w, doc.y - 2, w, 11)

    def title_line(title: str, detail: str, size: float) -> None:
        c.setFont(doc.bold, size)
        c.setFillColor(INK)
        c.drawString(MARGIN, doc.y, title)
        w = pdfmetrics.stringWidth(title, doc.bold, size)
        if data[title]["repo"]:
            doc.add_link(data[title]["repo"], MARGIN, doc.y - 2, w, 12)
        c.setFont(doc.sans, 8.8)
        c.setFillColor(MUTED)
        c.drawString(MARGIN + w + 7, doc.y, detail)
        right_link(data[title]["live"], 7.8)

    # -- masthead -----------------------------------------------------------
    c.setFont(doc.bold, 20)
    c.setFillColor(INK)
    c.drawString(MARGIN, doc.y - 3 * mm, name)
    doc.y -= 9.5 * mm
    c.setFont(doc.bold, 10.6)
    c.setFillColor(GREEN)
    c.drawString(MARGIN, doc.y, "Full-stack & blockchain developer")
    doc.y -= 5.6 * mm

    # Two rows, so the LinkedIn address is printed whole. It used to be cut
    # to "linkedin.com/in/ak..." and could not be read off a printed copy.
    rows = [
        [(email, f"mailto:{email}"), ("adejoke.my.id", "https://adejoke.my.id"),
         (urls["github"].replace("https://", ""), urls["github"])],
        [(urls["linkedin"].replace("https://www.", ""), urls["linkedin"]),
         (urls["x"].replace("https://", ""), urls["x"])],
    ]
    for row in rows:
        x0 = MARGIN
        for label, href in row:
            w = pdfmetrics.stringWidth(label, doc.mono, 8.4)
            c.setFont(doc.mono, 8.4)
            c.setFillColor(MUTED)
            c.drawString(x0, doc.y, label)
            doc.add_link(href, x0, doc.y - 2, w, 11)
            x0 += w + 7 * mm
        doc.y -= 4.5 * mm
    c.setStrokeColor(GREEN)
    c.setLineWidth(1.1)
    c.line(MARGIN, doc.y, PAGE_W - MARGIN, doc.y)
    doc.y -= 6 * mm

    doc.text(
        "I build web apps and payment tools in TypeScript, from the interface to the database. My work includes a "
        "live shop for a gadget store and nine deployed projects in total, eight of them open source. I am a "
        "first-year radiography student, available for contract work alongside my studies.",
        size=9.6,
        leading=4.8 * mm,
    )

    # -- projects -----------------------------------------------------------
    doc.heading("Projects")
    for title, period, role, points in PROJECTS:
        title_line(title, f"{role}, {period}", 10.2)
        doc.y -= 4.7 * mm
        doc.bullets(points)
        doc.y += 1.2 * mm
        c.setFont(doc.sans, 8.4)
        c.setFillColor(GREEN_SOFT)
        c.drawString(MARGIN + 5.2 * mm, doc.y, ", ".join(data[title]["stack"]))
        doc.y -= 5.8 * mm

    doc.heading("Joint builds with Johnson (Jayanng)")
    for title, period, line in JOINT:
        title_line(title, period, 9.6)
        doc.y -= 4.4 * mm
        doc.text(line, size=9, leading=4.3 * mm)
        doc.space(0.8 * mm)

    # -- skills: only what the projects above use ---------------------------
    doc.heading("Skills and education")
    for label, value in [
        ("Web", "TypeScript, Next.js, React, Tailwind CSS"),
        ("Backend", "Node.js, Fastify, Prisma, Postgres, Supabase"),
        ("Payments", "Nimiq, Lightning, Tachi signet, Solana, LI.FI"),
        ("Testing", "Vitest, Playwright, GitHub Actions"),
        ("Education", "Ajayi Crowther University: Radiography and radiation science, first-year, currently enrolled"),
    ]:
        c.setFont(doc.bold, 9)
        c.setFillColor(GREEN_SOFT)
        c.drawString(MARGIN, doc.y, label)
        c.setFont(doc.sans, 9)
        c.setFillColor(MUTED)
        c.drawString(MARGIN + 24 * mm, doc.y, value)
        doc.y -= 4.6 * mm

    if doc.page != 1:
        raise SystemExit("resume runs past one page: shorten PROJECTS or JOINT")
    doc.save()
    verify(OUT)
    print(f"wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    build()

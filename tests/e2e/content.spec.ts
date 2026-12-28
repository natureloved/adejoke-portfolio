import { expect, test } from "@playwright/test";
import { DESKTOP, expectNoHorizontalOverflow, gotoHomeFresh } from "./helpers";

/**
 * Data integrity. The site claims "no project described without a live demo or
 * a repository" and states hard numbers (453 tests, 9 demos, 8 repos). Those
 * are checkable against the content files and the rendered page, so they get
 * asserted rather than taken on trust.
 */

test.describe("flagship case studies", () => {
  test("each flagship has a live link and a repo", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const ids = ["tipwall", "satsloom", "acadex", "voz", "lighnib", "verdict"];
    for (const id of ids) {
      await page.goto(`/work/${id}`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("#case-title")).toBeVisible();
      const live = page.locator("a[href^='http']").filter({ hasText: /Open|Try/ });
      await expect(live.first(), `${id} has a live link`).toBeVisible();
      const repo = page.locator("a[href*='github.com']");
      await expect(repo.first(), `${id} has a repo link`).toBeVisible();
    }
  });

  test("proof numbers are not invented: they cite a real source", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // The flagship proof numbers appear in the dialog as value/label pairs.
    // This asserts the label exists next to the value, which is what makes the
    // number checkable.
    await page.goto("/work/satsloom", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".case-page")).toContainText("453");
    await expect(page.locator(".case-page")).toContainText("unit and integration tests");
    await expect(page.locator(".case-page a[href='https://github.com/natureloved/SatsLoom']").first()).toBeVisible();
  });
});

test.describe("lab builds", () => {
  test("every lab card carries a repository link", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // The lab is three featured cards since the 2026-12-21 cut. ELARSAGE
    // GADGETS, the one build whose repository is private, no longer sits
    // here: it is the live-shop callout in Selected work, asserted below.
    const cards = page.locator("#lab .lab-entry");
    const count = await cards.count();
    expect(count).toBe(3);

    for (let i = 0; i < count; i++) {
      const hrefs = await cards.nth(i).locator("a[href]").evaluateAll((els) =>
        els.map((e) => (e as HTMLAnchorElement).href),
      );
      expect(hrefs.some((h) => h.includes("github.com")), `lab card ${i} has a repo`).toBe(true);
    }
  });

  test("the stated counts match what is rendered", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // 9 projects on the page = 4 featured (ELARSAGE, TipWall, SatsLoom, Voz),
    // 2 compact rows, and 3 lab builds. 8 are open-source:
    // ELARSAGE's repository is private, so it is the one entry with no
    // Source link. 9 live demos: every project on the page links to a
    // deployment that loads, DrawBound included since its public fixture
    // went up (verified 200 on 2026-12-21). The tests figure is the
    // flagship merchant router's suite, 453, since SatsLoom was promoted
    // over DrawBound on 2026-12-21. Deriving rather than hardcoding
    // keeps this honest - a project added or removed without touching the
    // hero stat fails here instead of the site quietly advertising a
    // number that is no longer true.
    // The numbers count up to their real values on arrival, so poll for
    // the settled text rather than reading mid-animation. The assertion
    // is unchanged: the page must end on exactly these figures.
    await expect
      .poll(
        async () =>
          page.locator(".hero-stats div").evaluateAll((els) =>
            els.map((el) => el.querySelector("dd")?.textContent ?? ""),
          ),
        { timeout: 5_000 },
      )
      .toEqual(["453", "9", "8"]);
    const heroStats = await page.locator(".hero-stats div").evaluateAll((els) =>
      els.map((el) => ({
        value: el.querySelector("dd")?.textContent ?? "",
        label: el.querySelector("dt span[aria-hidden]")?.textContent ?? "",
      })),
    );
    expect(heroStats.map((s) => s.label)).toEqual([
      "automated tests",
      "live demos",
      "open-source projects",
    ]);

    const featured = await page.locator("#work .featured-card [data-case-opener]").count();
    const compact = await page.locator("#work .work-row [data-case-opener]").count();
    const labEntries = await page.locator("#lab .lab-entry").count();
    expect(featured).toBe(4);
    expect(compact).toBe(2);
    expect(labEntries).toBe(3);
    expect(featured + compact + labEntries).toBe(9);

    // Every lab entry carries its repository link on the card itself.
    const labRepos = await page.locator("#lab .lab-entry a.project-action[href*='github.com']").count();
    expect(labRepos).toBe(labEntries);

    // Every lab entry has a primary action pointing at something a visitor can
    // open: the live demo, since all three featured builds now have one.
    const labPrimary = await page
      .locator("#lab .lab-entry a.project-action-primary[href^='http']")
      .count();
    expect(labPrimary).toBe(labEntries);
  });

  test("every flagship's dialog links to a live site and a repository", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const ids = ["tipwall", "satsloom", "acadex", "voz", "lighnib", "verdict"];
    for (const id of ids) {
      await page.goto(`/work/${id}`, { waitUntil: "domcontentloaded" });
      const hrefs = await page
        .locator(".case-page a[href]")
        .evaluateAll((els) => els.map((a) => a.getAttribute("href")!));
      expect(hrefs.some((h) => /^https:\/\//.test(h)), `${id}: no live link`).toBe(true);
      expect(
        hrefs.some((h) => /^https:\/\/github\.com\//.test(h)),
        `${id}: no repo link`,
      ).toBe(true);
    }
  });
});

test.describe("glossary links", () => {
  test("jargon in a case study links to its definition", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Gloss links were defined but never used, which made the plain register
    // stop being self-sufficient the moment a reader met a word like
    // "settlement". This asserts the link exists and resolves to a real
    // glossary entry.
    await page.goto("/work/satsloom", { waitUntil: "domcontentloaded" });
    const link = page.locator("a.glossary-link[href^='#faq-']").first();
    await expect(link).toBeVisible();
    await expect(link).toHaveText("Settlement");

    const target = await link.getAttribute("href");
    await page.goto(`/${target}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(target!)).toHaveCount(1);
    await expect(page.locator(target!)).toContainText("The moment money actually lands");
  });
});

test.describe("case study routes", () => {
  test("a case study is a real shareable page", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/work/lighnib", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#case-title")).toHaveText("Lighnib");
    await expect(page).toHaveTitle(/Lighnib/);
  });

  test("an old hash link redirects to the case study route", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/#case-voz", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/work\/voz/);
    await expect(page.locator("#case-title")).toHaveText("Voz");
  });

  test("an unknown case study is not found", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    const res = await page.goto("/work/does-not-exist", { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(404);
  });

  test("ELARSAGE GADGETS has its own case study", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/work/elarsage-gadgets", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#case-title")).toHaveText("ELARSAGE GADGETS");
    await expect(page.locator(".case-page")).toContainText("WhatsApp");
    await expect(page.locator(".case-page")).toContainText("IMEI");
    await expect(page.locator(".case-page")).not.toContainText("testimonial");
  });

  test("every case study has a back link at the top and bottom", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const slug of ["elarsage-gadgets", "tipwall", "satsloom", "acadex", "voz", "lighnib", "verdict"]) {
      await page.goto(`/work/${slug}`, { waitUntil: "domcontentloaded" });
      const top = page.locator(".case-header .case-back");
      await expect(top).toBeVisible();
      await expect(top).toHaveAttribute("href", "/#work");
      const box = await top.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(40);
      await expect(page.locator(".case-footer a[href='/#work']")).toBeVisible();
      await expect(page.locator(".site-header .brand")).toHaveAttribute("href", "/");
    }
  });

  test("mobile case-study facts stack as full-width rows", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/work/elarsage-gadgets", { waitUntil: "domcontentloaded" });
    await page.locator(".case-facts").scrollIntoViewIfNeeded();

    const facts = page.locator(".case-fact");
    await expect(facts).toHaveCount(6);

    const boxes = await facts.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        const dt = el.querySelector("dt")!.getBoundingClientRect();
        const dd = el.querySelector("dd")!.getBoundingClientRect();
        return {
          width: r.width,
          dtTop: dt.top,
          ddTop: dd.top,
          dtHeight: dt.height,
        };
      }),
    );
    for (const box of boxes) {
      expect(box.width).toBeGreaterThan(240);
      expect(box.ddTop).toBeGreaterThanOrEqual(box.dtTop + box.dtHeight - 1);
      expect(box.dtHeight).toBeLessThan(40);
    }

    const pills = await page.locator(".case-facts .project-tags span").evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().height),
    );
    for (const height of pills) {
      expect(height).toBeLessThan(36);
    }
  });
});

test.describe("toolkit", () => {
  test("no tool overlaps another at any width", async ({ page }) => {
    test.setTimeout(90_000);
    for (const width of [360, 390, 480, 600, 768, 900, 1020, 1130, 1280, 1600]) {
      await page.setViewportSize({ width, height: 800 });
      await gotoHomeFresh(page);

      // The bug: the strip was one unwrappable flex line, so a squeezed tool
      // rode up over its neighbour. Four pairs collided at 768px and all ten
      // stacked inside a 100px list at 390px.
      const collisions = await page.evaluate(() => {
        const items = [...document.querySelectorAll(".toolkit .tool")].map((el) =>
          el.getBoundingClientRect(),
        );
        const bad: string[] = [];
        for (let i = 0; i < items.length - 1; i++) {
          const a = items[i];
          const b = items[i + 1];
          const sameRow = Math.abs(a.top - b.top) < 4;
          if (sameRow && a.right > b.left + 1) {
            bad.push(`items ${i} and ${i + 1} overlap by ${Math.round(a.right - b.left)}px`);
          }
        }
        return bad;
      });
      expect(collisions, `at ${width}px`).toEqual([]);
    }
  });

  test("every tool keeps its badge beside its label", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // The badge is aria-hidden, so its letter is not part of the accessible
    // name. What matters is that it is positioned before the label with a
    // gap, not painted on top of it.
    const bad = await page.evaluate(() => {
      const out: string[] = [];
      for (const li of document.querySelectorAll<HTMLElement>(".toolkit .tool")) {
        const text = (li.textContent ?? "").trim();
        const badge = li.querySelector(".next-mark, svg");
        if (!badge) continue;
        const b = badge.getBoundingClientRect();
        const l = li.getBoundingClientRect();
        // The badge starts at the left edge of the item.
        if (b.left < l.left - 1) out.push(`${text}: badge starts ${Math.round(l.left - b.left)}px left of item`);
      }
      return out;
    });
    expect(bad).toEqual([]);
  });
});

test.describe("icons", () => {
  test("every icon carries the viewBox that keeps its scale", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Without a viewBox a 24-unit path is stretched into whatever pixel box
    // the element has, so the same arrow draws at different scales in a 17px
    // button and a 34px circle, and the small one loses its arrowhead.
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll("svg.icon")]
        .filter((s) => !s.getAttribute("viewBox"))
        .map((s) => s.querySelector("use")?.getAttribute("href") ?? "unknown"),
    );
    expect(missing).toEqual([]);
  });

  test("every icon reference resolves to a defined path", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const broken = await page.evaluate(() =>
      [...document.querySelectorAll("use")]
        .map((u) => u.getAttribute("href") ?? "")
        .filter((href) => !document.getElementById(href.replace("#", ""))),
    );
    expect(broken).toEqual([]);
  });
});

test.describe("content is real, not placeholder", () => {
  test("no lorem ipsum anywhere on the page", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const body = (await page.locator("body").innerText()).toLowerCase();
    expect(body).not.toContain("lorem");
    expect(body).not.toContain("ipsum");
    expect(body).not.toContain("placeholder text");
    expect(body).not.toContain("todo:");
    expect(body).not.toContain("coming soon");
  });

  test("provisional data is labelled provisional in-app", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Acadex explicitly marks 2026/2027 dates provisional because public
    // sources conflict; the claim is that uncertainty is surfaced, not hidden.
    await page.goto("/work/acadex", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".case-page")).toContainText(/provisional/i);
  });

  test("house style: no em dashes in visible copy", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const body = await page.locator("body").innerText();
    expect(body).not.toContain("—");
  });
});

test.describe("lab cards link to their live demos", () => {
  test("every lab card links to both its demo and its repo", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // The gap this closes: the section is sold on "each one loads, checked
    // from this page", but the cards only ever linked to GitHub, so a visitor
    // had to go to the repo, read the README and hunt for the URL.
    const cards = await page.evaluate(() =>
      [...document.querySelectorAll("#lab .lab-entry")].map((c) => {
        const links = [...c.querySelectorAll("a.project-action")].map((a) => ({
          text: (a.textContent || "").trim(),
          href: a.getAttribute("href") || "",
        }));
        return {
          name:
            c.querySelector(".project-title")?.textContent?.trim() ?? "",
          links,
        };
      }),
    );

    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      const source = card.links.find((l) => /Source/i.test(l.text));

      // A live demo is expected wherever one exists. All three featured
      // builds have one: DrawBound dropped to the lab with its live
      // fixture, so it links Live like the others instead of Source only.
      const live = card.links.find((l) => /Live/i.test(l.text));
      const repo = card.links.find((l) => /Source/i.test(l.text));
      expect(live, `${card.name} has no Live link`).toBeTruthy();
      expect(live!.href).toMatch(/^https:\/\//);
      if (card.name === "DrawBound") {
        expect(live!.href).toBe("https://drawbound-eight.vercel.app");
      }

      expect(source, `${card.name} has no Source link`).toBeTruthy();
      expect(source!.href).toMatch(/^https:\/\/github\.com\//);
    }
  });

  test("no card relies on an unlabelled icon to reach its source", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // The old card's only click target was a bare </> circle with no text.
    const unlabelled = await page.evaluate(() =>
      [...document.querySelectorAll("#lab .lab-entry a")]
        .filter((a) => !(a.textContent || "").trim() && !a.getAttribute("aria-label"))
        .map((a) => a.getAttribute("href") || ""),
    );
    expect(unlabelled).toEqual([]);
  });

  test("each card states whether it is live or source only", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // The signal moved with the previews: a framed card says "Live
    // preview" in its browser chrome, the screenshot card keeps the
    // status pill. Either way the word and data-live must agree, or
    // the section lies.
    const statuses = await page.evaluate(() =>
      [...document.querySelectorAll("#lab .lab-entry")].map((c) => ({
        live: c.getAttribute("data-live"),
        text: c.querySelector(".lab-live")?.textContent?.trim() ?? "",
      })),
    );
    expect(statuses.length).toBeGreaterThan(0);
    for (const s of statuses) {
      expect(["Live", "Live preview", "Screenshot", "Source only"]).toContain(s.text);
      expect(s.live).toBe(s.text === "Source only" ? "false" : "true");
    }
  });

  test("the year chip is gone", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Every entry read "2026", so the chip carried zero information while
    // taking a tag slot. Keep the data, drop the display.
    const years = await page.evaluate(() =>
      [...document.querySelectorAll("#lab .lab-entry .project-tags span")]
        .map((s) => (s.textContent || "").trim())
        .filter((t) => /^20\d\d$/.test(t)),
    );
    expect(years).toEqual([]);
  });

  test("the status pill never sits under the title text", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Measured against the text box, not the padded box: the title reserves
    // room with padding-right, so a box-level comparison reports a collision
    // that is not there.
    const bad = await page.evaluate(() => {
      const out: string[] = [];
      for (const c of document.querySelectorAll<HTMLElement>("#lab .project-card")) {
        const pill = c.querySelector(".project-status");
        const h3 = c.querySelector<HTMLElement>(".project-title");
        if (!pill || !h3) continue;
        const pr = pill.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(h3);
        const tr = range.getBoundingClientRect();
        const name = h3.textContent?.trim() ?? "";
        if (pr.left < tr.right) out.push(`${name}: pill overlaps title by ${Math.round(tr.right - pr.left)}px`);
      }
      return out;
    });
    expect(bad).toEqual([]);
  });
});

test.describe("the header shows one reading toggle", () => {
  test("exactly one visible toggle at desktop width", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Two "Plain / Technical" controls on screen at once reads as a bug: a
    // visitor cannot tell which one is live.
    const visible = await page.evaluate(() => {
      const rect = (el: Element) => el.getBoundingClientRect();
      return [...document.querySelectorAll(".reading-switch")].filter((s) => {
        const r = rect(s);
        return r.width > 0 && r.height > 0;
      }).length;
    });
    expect(visible).toBe(1);
  });

  test("the single toggle stays in the header below the collapse", async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    await gotoHomeFresh(page);

    await expect(page.locator(".site-header .header-reading .reading-switch")).toBeVisible();
    await expect(page.locator(".reading-switch")).toHaveCount(1);
  });

  test("the reading toggle still works from the header", async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    await gotoHomeFresh(page);

    const toggle = page.locator(".site-header .header-reading");
    await toggle.getByRole("button", { name: "Technical" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-reading", "technical");
    await toggle.getByRole("button", { name: "Plain" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-reading", "plain");
  });
});

test.describe("selected work opens with the hire-for line and the real shop", () => {
  test("what he wants to be hired for sits above the projects", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Reviewer feedback, 2026-12-21: the answer used to live only in the
    // FAQ. It now opens Selected work, above the first project card.
    const work = page.locator("#work");
    await expect(work).toContainText(
      "Hire me for full-stack product engineering",
    );
    const hireBox = await work.locator(".section-description").boundingBox();
    const firstCard = await work.locator(".featured-card").first().boundingBox();
    expect(hireBox!.y).toBeLessThan(firstCard!.y);
  });

  test("ELARSAGE GADGETS is a featured card with Live and Case study links", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const shop = page.locator("#work .featured-card", { hasText: "ELARSAGE GADGETS" });
    await expect(shop).toBeVisible();
    await expect(shop).toContainText("Live client build");
    await expect(shop).toContainText("Computer Village, Ikeja");

    const hrefs = await shop.locator("a[href]").evaluateAll((els) =>
      els.map((e) => (e as HTMLAnchorElement).getAttribute("href")),
    );
    expect(hrefs).toContain("https://elarsage-gadgets.vercel.app");
    expect(hrefs).toContain("/work/elarsage-gadgets");
    expect(hrefs.some((h) => h?.includes("github.com"))).toBe(false);

    const featuredNames = await page.locator("#work .featured-card .project-title").allTextContents();
    expect(featuredNames.map((t) => t.trim())).toEqual([
      "ELARSAGE GADGETS",
      "TipWall",
      "SatsLoom",
      "Voz",
    ]);
    const compactNames = await page.locator("#work .work-row .project-title").allTextContents();
    expect(compactNames.map((t) => t.trim())).toEqual(["Acadex", "Lighnib"]);
  });

  test("the cut projects are gone from the page", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Cut 2026-12-21; see docs/hire-for-cut-design-contract.md. A cut
    // project named in copy would send a reader looking for a card that
    // is not there.
    const body = await page.locator("body").innerText();
    for (const name of ["PegWatch", "NutCheck", "Proof of Rest", "Staxiq", "ExpatShip", "Deadman Vault", "HashPilot", "TonPilot", "StashFlow"]) {
      expect(body, `${name} was cut and must not be named`).not.toContain(name);
    }
  });
});

test.describe("questions section layout", () => {
  test("the two lists are labelled and counted", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);
    await page.locator("#faq").scrollIntoViewIfNeeded();

    // The section is two different lists. Labelling each with its own count
    // is what stops the second one reading as an afterthought hanging off
    // the bottom of the first.
    const questions = page.locator("#faq .faq-column").filter({ hasText: "Questions" }).first();
    const glossary = page.locator("#faq .faq-column").filter({ hasText: "Glossary" }).first();

    await expect(questions.locator(".faq-column-count")).toHaveText("8");
    await expect(glossary.locator(".faq-column-count")).toHaveText("4");
    await expect(questions.locator("details")).toHaveCount(8);
    await expect(glossary.locator("details")).toHaveCount(4);
  });

  test("the glossary heading no longer says 'in plain English'", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);
    await page.locator("#faq").scrollIntoViewIfNeeded();

    // The intro paragraph already says the jargon is "defined in one
    // sentence each", so the heading repeated it and ran longer than the
    // terms it introduced.
    await expect(page.locator("#faq")).not.toContainText("in plain English");
    await expect(page.locator("#faq .faq-column").filter({ hasText: "Glossary" }).first()).toContainText(
      "Glossary",
    );
  });

  test("the lists sit side by side on a wide screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await gotoHomeFresh(page);
    await page.locator("#faq").scrollIntoViewIfNeeded();

    // Same row, different columns. Stacked would mean the second list
    // starts below where the first one ends.
    const q = await page.locator("#faq .faq-column").nth(0).boundingBox();
    const g = await page.locator("#faq .faq-column").nth(1).boundingBox();
    expect(q && g).toBeTruthy();
    expect(Math.abs(q!.y - g!.y)).toBeLessThan
      (4);
    expect(g!.x).toBeGreaterThan(q!.x + q!.width - 1);
  });

  test("the glossary stays a link target for inline jargon", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Restructuring moved the glossary into its own column. The ids on the
    // entries are what `Gloss` points at from a case study, so they have to
    // survive the layout change.
    await page.goto("/work/satsloom", { waitUntil: "domcontentloaded" });
    const link = page.locator("a.glossary-link").first();
    const href = await link.getAttribute("href");
    expect(href).toMatch(/^#faq-/);

    await page.goto(`/${href}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(href!)).toHaveCount(1);
  });
});

test.describe("the narrative matches reality", () => {
  test("no claim the owner has contradicted survives anywhere", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // These are claims the owner explicitly corrected: nursing and a
    // computer science degree were never enrolled in, and the location and
    // WATLP certification were removed at the owner's request. A build that
    // still shows any of them is claiming something untrue, which is the
    // one thing this page promises not to do.
    const body = await page.locator("body").innerText();
    for (const claim of ["nursing", "BSc", "WATLP", "night shift"]) {
      expect(body, `${claim} still appears on the page`).not.toContain(claim);
    }
    await expect(page.locator("#contact")).toContainText("Lagos, Nigeria");
    await expect(page.locator("#contact")).toContainText("WAT (UTC+1)");
  });

  test("no project is named that is not on the page", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // A project dropped from the portfolio must not be cited in copy, or a
    // reader goes looking for something that does not exist. Only the
    // capability cards' "examples" lines are checked, because those are the
    // ones written in the "Name / descriptor" form. The positioning copy
    // also uses slashes for technologies ("Stacks/Clarity", "EVM
    // (Solidity/Foundry)"), which are not projects and must not be matched.
    const known = await page.evaluate(() => {
      const names = new Set<string>();
      for (const el of document.querySelectorAll("#lab .project-title, #work .project-title")) {
        const t = (el.textContent || "").trim();
        if (t) names.add(t.toLowerCase());
      }
      return [...names];
    });

    // Only leaf text nodes using the "Name / descriptor" form, taken from
    // the capability section, so technology lists cannot be mistaken for
    // project names.
    const cited = await page.evaluate(() => {
      const out: string[] = [];
      for (const el of document.querySelectorAll("#expertise *")) {
        if (el.children.length) continue;
        const text = (el.textContent || "").trim();
        if (text.includes(" / ")) out.push(text);
      }
      return out;
    });

    const names = new Set<string>();
    for (const line of cited) {
      for (const m of line.matchAll(/([A-Z][A-Za-z0-9]+)\s*\//g)) names.add(m[1]);
    }
    const unknown = [...names].filter((n) => !known.includes(n.toLowerCase()));
    expect(unknown, `named projects not on the page: ${unknown.join(", ")}`).toEqual([]);
  });

  test("the story states the correct chronology", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const about = page.locator("#about");
    // Software first, radiography now: the owner's actual order.
    await expect(about).toContainText("I started as a full-stack and blockchain developer");
    await expect(about).toContainText("first-year radiography student");

    // The three fields, in order.
    const chapters = await page
      .locator("#about .about-chapter-period")
      .evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
    expect(chapters).toEqual(["Software", "Web3 & AI", "Radiography"]);
  });

  test("the facts chips carry the corrected credentials", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const facts = await page
      .locator("#about .about-fact")
      .evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
    expect(facts).toEqual([
      "First-year radiography student",
      "Full-stack & blockchain developer",
      "Open to contracts and teams",
    ]);
  });
});


test.describe("the resume download", () => {
  test("the file is served as a valid PDF", async ({ page }) => {
    // A resume that opens blank is a broken document, not a broken link, so
    // the assertion is on the payload: the magic bytes, a page object, and a
    // size that rules out a truncated or empty file.
    const res = await page.request.get("/resume.pdf");
    expect(res.status(), "resume.pdf is served").toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");

    const body = Buffer.from(await res.body());
    expect(body.subarray(0, 5).toString()).toBe("%PDF-");
    expect(body.byteLength, "the resume is not empty").toBeGreaterThan(3000);
    expect(body.toString("latin1").match(/\/Type\s*\/Page[^s]/g)?.length ?? 0).toBeGreaterThan(0);
  });

  test("the hero links to it as a download", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const link = page.locator('a[href="/resume.pdf"]');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("download", "Akinola-Adejoke-Resume.pdf");
    await expect(link).toContainText(/résumé/i);
  });
});

test.describe("the person section is laid out in bands", () => {
  test("the three bands stack in order and never overlap", async ({ page }) => {
    // The section used to be one narrow column of copy beside a short
    // illustration that `align-items: center` floated in the middle of it:
    // 1601px of copy against a 372px image, with a 614px dead band above
    // the art. The bands are what fix that, so the order is asserted rather
    // than assumed - a future change that puts the art back in a float would
    // break this.
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);
    await page.locator("#about").scrollIntoViewIfNeeded();

    const bands = await page.locator("#about .about-head, #about .about-body, #about .about-foot").evaluateAll(
      (els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
        }),
    );
    expect(bands).toHaveLength(3);
    expect(bands[0].top).toBeLessThan(bands[1].top);
    expect(bands[1].top).toBeLessThan(bands[2].top);
    // Each band starts where the previous one ended: no gaps, no overlaps.
    expect(bands[1].top).toBeGreaterThanOrEqual(bands[0].bottom - 1);
    expect(bands[2].top).toBeGreaterThanOrEqual(bands[1].bottom - 1);
  });

  test("the illustration keeps a landscape frame at every width", async ({ page }) => {
    // The artwork is 520x372 landscape with its content in the upper two
    // thirds. In a portrait frame `preserveAspectRatio="slice"` crops real
    // drawing from the top and bottom and leaves the foot empty, which is
    // what made it read as a squat strip on a phone.
    for (const width of [1440, 1020, 780, 390, 360]) {
      await page.setViewportSize({ width, height: 900 });
      await gotoHomeFresh(page);
      await page.locator("#about").scrollIntoViewIfNeeded();

      const ratio = await page.evaluate(() => {
        const r = document.querySelector(".desk-visual")!.getBoundingClientRect();
        return r.width / r.height;
      });
      expect(ratio, `at ${width}px`).toBeGreaterThan(1);
    }
  });

  test("the illustration caption stays inside the frame", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await gotoHomeFresh(page);
    await page.locator("#about").scrollIntoViewIfNeeded();

    const inside = await page.evaluate(() => {
      const frame = document.querySelector(".desk-visual")!.getBoundingClientRect();
      const note = document.querySelector(".desk-note")!.getBoundingClientRect();
      return (
        note.left >= frame.left - 1 &&
        note.right <= frame.right + 1 &&
        note.top >= frame.top - 1 &&
        note.bottom <= frame.bottom + 1
      );
    });
    expect(inside).toBe(true);
  });

  test("no horizontal overflow in the section at any width", async ({ page }) => {
    for (const width of [1600, 1440, 1280, 1020, 780, 390, 360]) {
      await page.setViewportSize({ width, height: 900 });
      await gotoHomeFresh(page);
      await expectNoHorizontalOverflow(page);
    }
  });
});

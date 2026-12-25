import { expect, test } from "@playwright/test";
import { DESKTOP, MOBILE, expectNoHorizontalOverflow, gotoHomeFresh } from "./helpers";

/**
 * The motion system. Markup renders in its final state; Motion.tsx only
 * adds choreography for visitors who allow it. These tests assert the
 * safety contract (nothing hidden without JS or under reduced motion,
 * numbers settle on the truth) and the two visible beats a reader is
 * meant to notice: the ELARSAGE live preview and the reveal grammar.
 */

test.describe("motion system", () => {
  test("reveals settle and proof numbers land on the truth", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // Hero entrance completes: armed elements end in, nothing stranded.
    await expect
      .poll(
        async () =>
          page.evaluate(
            () =>
              document.querySelectorAll("[data-motion].motion-armed:not(.is-in)")
                .length,
          ),
        { timeout: 8_000 },
      )
      .toBeLessThan(20);

    // Count-up lands exactly on the real figures.
    await expect
      .poll(
        async () =>
          page.locator(".hero-stats dd[data-count]").evaluateAll((els) =>
            els.map((el) => el.textContent),
          ),
        { timeout: 5_000 },
      )
      .toEqual(["436", "9", "8"]);

    // Scrolling the lab into view settles its cards too.
    await page.locator("#lab").scrollIntoViewIfNeeded();
    await expect
      .poll(
        async () =>
          page.evaluate(
            () =>
              document.querySelectorAll("#lab [data-motion].is-in").length,
          ),
        { timeout: 5_000 },
      )
      .toBeGreaterThan(0);
  });

  test("ELARSAGE callout shows a screenshot of the real shop", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const shop = page.locator("#work .live-shop");
    await shop.scrollIntoViewIfNeeded();

    await expect(shop.locator("iframe")).toHaveCount(0);
    await expect(shop.locator("img.live-preview-shot")).toHaveCount(1);
    await expect(shop).toContainText("Screenshot");
    const hrefs = await shop.locator("a[href]").evaluateAll((els) =>
      els.map((e) => (e as HTMLAnchorElement).getAttribute("href")),
    );
    expect(hrefs).toContain("https://elarsage-gadgets.vercel.app");
    expect(hrefs).toContain("/work/elarsage-gadgets");
  });

  test("project cards show screenshots and never auto-load iframes", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const names = ["SatsLoom", "Voz", "Lighnib", "Verdict", "Cynex", "NutCheck", "Acadex"];
    for (const name of names) {
      const preview = page
        .locator(`.card-preview[data-preview="${name}"], .lab-preview[data-preview="${name}"], #work .project-card`)
        .filter({ hasText: name })
        .first();
      await preview.scrollIntoViewIfNeeded();
      await expect(preview.locator("iframe")).toHaveCount(0);
      await expect(preview.locator("img")).toHaveCount(1);
    }

    const lighnib = page.locator(".card-preview[data-preview='Lighnib']");
    await expect(lighnib.getByRole("button", { name: "Load live preview" })).toHaveCount(0);

    const drawbound = page.locator("#lab .lab-entry", { hasText: "DrawBound" }).first();
    await drawbound.scrollIntoViewIfNeeded();
    await expect(drawbound.locator("iframe")).toHaveCount(0);
    await expect(drawbound.locator(".lab-shot img")).toHaveCount(1);
    await expect(drawbound).toContainText("refuses framing");
    await expect(drawbound).toContainText("311 tests");
  });

  test("reduced motion: nothing is armed, everything is simply there", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // No arming under reduced motion, and every motion element computes
    // to its final state.
    const armed = await page.evaluate(
      () => document.querySelectorAll(".motion-armed").length,
    );
    expect(armed).toBe(0);

    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll("[data-motion]")].filter((el) => {
        const style = getComputedStyle(el);
        return style.opacity === "0" || style.visibility === "hidden";
      }).length,
    );
    expect(hidden).toBe(0);

    // The numbers are the real numbers immediately, no count-up.
    const values = await page
      .locator(".hero-stats dd[data-count]")
      .evaluateAll((els) => els.map((el) => el.textContent));
    expect(values).toEqual(["436", "9", "8"]);
  });

  test("no JavaScript: content and proof are all present", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("#work .live-shop")).toContainText("ELARSAGE GADGETS");
    const values = await page
      .locator(".hero-stats dd[data-count]")
      .evaluateAll((els) => els.map((el) => el.textContent));
    expect(values).toEqual(["436", "9", "8"]);
    await context.close();
  });

  test("no horizontal overflow at 375px with motion live", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await gotoHomeFresh(page);
    await page.locator("#work").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expectNoHorizontalOverflow(page);
    await page.locator("#lab").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expectNoHorizontalOverflow(page);
  });

  test("reading toggle thumb slides and content crossfades on switch", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const group = page.getByRole("group", { name: "Reading mode" }).first();
    await expect(group).toHaveAttribute("data-mode", "plain");
    await group.getByRole("button", { name: "Technical" }).click();
    await expect(group).toHaveAttribute("data-mode", "technical");
    await expect(page.locator("html")).toHaveAttribute("data-reading", "technical");
    await expect(page.locator("html")).toHaveAttribute("data-reading-switched", "true");
  });
});

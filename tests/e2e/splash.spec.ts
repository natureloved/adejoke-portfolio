import { expect, test } from "@playwright/test";
import { DESKTOP, MOBILE, expectNoHorizontalOverflow } from "./helpers";

/**
 * The opening boot check. It runs once per session, shows the site's own
 * verified proof lines, then lifts and reveals the content. Every exit is
 * instant: Skip, Escape, a tap anywhere, or the timer. It never appears
 * under reduced motion or without JavaScript.
 */

test.describe("opening boot check", () => {
  test("shows the three check lines, then opens the site on its own", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/?splash=1", { waitUntil: "domcontentloaded" });

    const splash = page.locator(".splash");
    await expect(splash).toBeVisible();
    // One expectation for all the copy: the splash stays up for ten
    // seconds, so seven separate assertions would be slow but not racy.
    await expect(splash).toHaveText(
      /Akinola Adejoke.*225 automated tests.*green.*17 live demos.*17 open-source projects.*linked.*Every claim on this page links to something you can check\./s,
    );
    await expect(splash.getByRole("button", { name: "Skip" })).toBeVisible();

    // It lifts on its own after ten seconds.
    await expect(splash).toBeHidden({ timeout: 15_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("Skip dismisses it at once", async ({ page }) => {
    await page.goto("/?splash=1", { waitUntil: "domcontentloaded" });
    const splash = page.locator(".splash");
    await expect(splash).toBeVisible();

    // Act at once: the splash stays up for ten seconds, so there is no
    // race with the timer here.
    await splash.getByRole("button", { name: "Skip" }).click();
    await expect(splash).toBeHidden({ timeout: 5_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("Escape dismisses it", async ({ page }) => {
    await page.goto("/?splash=1", { waitUntil: "domcontentloaded" });
    const splash = page.locator(".splash");
    await expect(splash).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(splash).toBeHidden({ timeout: 5_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("tapping the splash dismisses it", async ({ page }) => {
    await page.goto("/?splash=1", { waitUntil: "domcontentloaded" });
    const splash = page.locator(".splash");
    await expect(splash).toBeVisible();

    await page.mouse.click(40, 40);
    await expect(splash).toBeHidden({ timeout: 5_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("shows once per session", async ({ page }) => {
    await page.goto("/?splash=1", { waitUntil: "domcontentloaded" });
    // Assert visible first: toBeHidden passes at once when the splash has
    // not hydrated in yet, which would skip the dismiss and leave the
    // session flag unset, so the second load would show it again.
    await expect(page.locator(".splash")).toBeVisible();
    await expect(page.locator(".splash")).toBeHidden({ timeout: 15_000 });

    // A second load in the same session opens straight onto the content.
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".splash")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("never shows under reduced motion, even when forced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?splash=1", { waitUntil: "domcontentloaded" });

    await expect(page.locator(".splash")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("no horizontal overflow at 375px while the splash is up", async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto("/?splash=1", { waitUntil: "domcontentloaded" });

    await expect(page.locator(".splash")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("no JavaScript, no splash, content visible", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.locator(".splash")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await context.close();
  });
});

import { expect, test, type Page } from "@playwright/test";

/**
 * Shared helpers. Every spec that navigates waits for the same thing, so the
 * definition of "the page is ready" lives in one place rather than in fourteen
 * copies of `waitForLoadState`.
 */

export const DESKTOP = { width: 1280, height: 800 };
export const MOBILE = { width: 390, height: 844 };

/** Every section the nav links to, in page order. */
export const SECTIONS = [
  "work",
  "expertise",
  "process",
  "lab",
  "about",
  "faq",
] as const;

export async function gotoHome(page: Page) {
  // ?splash=0 keeps the opening check out of every other spec: the splash
  // is tested in splash.spec.ts, and the rest of the suite asserts on the
  // page itself rather than waiting out a 1.2s opening on every navigation.
  await page.goto("/?splash=0", { waitUntil: "domcontentloaded" });
  // The hero is server-rendered, so the headline is present in the HTML before
  // hydration. Waiting on it and not on "networkidle" keeps the suite from
  // timing out on the font and image fetches.
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

/** The reading toggle writes to localStorage; tests start from a clean slate. */
export async function gotoHomeFresh(page: Page) {
  await page.goto("/?splash=0", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => window.localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

export async function setReadingMode(page: Page, mode: "Plain" | "Technical") {
  // Two switches exist by design: one in the sticky header, one in the hero.
  // Both drive the same setting, so the test drives the one it can see and
  // asserts the outcome rather than which instance was clicked.
  const group = page.getByRole("group", { name: "Reading mode" }).first();
  await group.getByRole("button", { name: mode }).click();
  await expect(page.locator("html")).toHaveAttribute("data-reading", mode.toLowerCase());
}

/** No horizontal scroll: content must not overflow at any supported width. */
export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const el = document.documentElement;
    return el.scrollWidth - el.clientWidth;
  });
  expect(overflow, `document scrolls horizontally by ${overflow}px`).toBeLessThanOrEqual(0);
}

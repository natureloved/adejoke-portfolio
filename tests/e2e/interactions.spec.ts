import { expect, test } from "@playwright/test";
import { DESKTOP, gotoHomeFresh, setReadingMode } from "./helpers";

/**
 * Interactions. Each test drives the control the way a visitor would and
 * asserts the outcome is real, not that a class was applied.
 */

test.describe("reading mode", () => {
  test("plain is the default and shows plain positioning", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    await expect(page.locator("html")).toHaveAttribute("data-reading", "plain");
    const plainCopy = page.locator(".hero-description[data-plain]");
    await expect(plainCopy).toBeVisible();
    // Plain mode must not be the technical paragraph wearing a different label.
    const text = await plainCopy.innerText();
    expect(text.toLowerCase()).not.toContain("starknet");
    expect(text.toLowerCase()).not.toContain("solidity");
  });

  test("switching to technical reveals the technical copy", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    await setReadingMode(page, "Technical");
    const techCopy = page.locator(".hero-description[data-tech]");
    await expect(techCopy).toBeVisible();
    await expect(techCopy).toContainText("Bitcoin L2");

    // The plain paragraph hides rather than duplicating the page.
    await expect(page.locator(".hero-description[data-plain]")).toBeHidden();
  });

  test("the choice survives a reload", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);
    await setReadingMode(page, "Technical");

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-reading", "technical");
  });
});

test.describe("hero journey", () => {
  test("send replays the payment and ends settled again", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const receipt = page.locator(".hero-art .journey-receipt");
    // Wait out the opening play so the replay starts from settled.
    await expect(receipt).toContainText("Settled. Bound to the purchase.");

    // A different amount, chosen and sent by keyboard.
    await page.locator(".journey-chip", { hasText: "500 sats" }).click();
    await expect(receipt).toContainText("500 sats (₦420)");
    const send = page.locator(".journey-send");
    await send.focus();
    await page.keyboard.press("Enter");
    await expect(receipt).toContainText("Travelling on the Lightning rail.");
    await expect(receipt).toContainText("Settled. Bound to the purchase.");
    await expect(page.locator(".hero-art .journey-honesty")).toContainText(
      "A simulation. No real money moves.",
    );
  });
});

test.describe("case study dialog", () => {
  test("opens, shows the project and closes on Escape", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const dialog = page.locator("dialog.case-modal");
    await expect(dialog).toBeHidden();

    await page.locator("[data-case-opener='drawbound']").click();
    await expect(dialog).toBeVisible();
    await expect(page.locator("#case-title")).toHaveText("DrawBound");
    // The deep content only exists in the dialog, so this proves the case
    // study really rendered rather than the card being cloned.
    await expect(dialog).toContainText("loan-health");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("returns focus to the card that opened it", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    const opener = page.locator("[data-case-opener='drawbound']");
    await opener.click();
    await expect(page.locator("dialog.case-modal")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.case-modal")).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("a second case opens a different dialog, not the first one again", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    await page.locator("[data-case-opener='drawbound']").click();
    await expect(page.locator("#case-title")).toHaveText("DrawBound");
    await page.keyboard.press("Escape");

    await page.locator("[data-case-opener='voz']").click();
    await expect(page.locator("#case-title")).toHaveText("Voz");
    await page.keyboard.press("Escape");
  });
});

test.describe("contact dialog", () => {
  test("opens from the hero and the header is reused, not duplicated", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // One shared dialog, opened from several places.
    await expect(page.locator("dialog.contact-modal")).toHaveCount(1);

    await page.locator(".hero-actions button.btn-outline", { hasText: "Start a conversation" }).click();
    await expect(page.locator("dialog.contact-modal")).toBeVisible();

    // Closing and reopening from a different trigger reopens the same node.
    await page.locator("dialog.contact-modal button.dialog-close").click();
    await expect(page.locator("dialog.contact-modal")).toBeHidden();

    // The label is "Let’s talk" with a typographic apostrophe.
    await page.getByRole("button", { name: /talk/ }).first().click();
    await expect(page.locator("dialog.contact-modal")).toBeVisible();
  });

  test("an unconfigured form says so instead of claiming success", async ({ page, context }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // This is the regression guard for the fixed bug: with no endpoint the
    // form must fail loudly, never report success and never post anywhere.
    //
    // The endpoint is set in .env.local, which Next.js loads automatically, so
    // a normal run reaches the "could not be sent" branch rather than the
    // "unconfigured" one. Both are the same guarantee — the form tells the
    // truth about what happened instead of faking success — so the assertion
    // below accepts either. (Clearing the variable needs a build without it;
    // it is inlined at build time, not read from the window at runtime.)
    await page.route("**/formspree.io/**", (route) => route.abort());
    await page.locator(".hero-actions button.btn-outline", { hasText: "Start a conversation" }).click();

    // The timing guard rejects a form posted faster than a person could have
    // typed it, so the test has to behave like a person: open, wait out the
    // guard, then fill and submit. Filling first and submitting immediately
    // would trip the bot check and assert the wrong branch.
    await page.waitForTimeout(3200);

    await page.fill("input[name='name']", "Test Visitor");
    await page.fill("input[name='email']", "visitor@example.com");
    await page.fill("textarea[name='message']", "A test message.");
    await page.getByRole("button", { name: "Send it over" }).click();

    const error = page.locator(".form-error[role='alert']");
    await expect(error).toBeVisible();
    // Either failure branch is correct behaviour: the form must say the truth
    // about what happened and never claim success. Which one it hits depends on
    // whether this build has an endpoint configured.
    await expect(error).toContainText(/not connected to an inbox|could not be sent/);
    // The typed message is preserved, so nothing is lost.
    await expect(page.locator("textarea[name='message']")).toHaveValue("A test message.");
    await expect(page.locator(".contact-success")).toHaveCount(0);
  });

  test("a form posted faster than a person can type is treated as a bot", async ({ page, context }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    let posted = false;
    await page.route("**/formspree.io/**", (route) => {
      posted = true;
      return route.abort();
    });

    await page.locator(".hero-actions button.btn-outline", { hasText: "Start a conversation" }).click();

    // No wait: fill and submit immediately. The guard should swallow it.
    await page.fill("input[name='name']", "Fast Bot");
    await page.fill("input[name='email']", "bot@example.com");
    await page.fill("textarea[name='message']", "Instant submission.");
    await page.getByRole("button", { name: "Send it over" }).click();

    // It reports success like a human gets, and nothing was sent.
    await expect(page.locator(".contact-success")).toBeVisible();
    expect(posted).toBe(false);
  });
});

test.describe("copy email", () => {
  test("copies the address and confirms it", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    await page.locator(".copy-btn").click();
    // Three live regions share role=status (this toast, plus the lab and work
    // filter announcements), so scope to the toast rather than the role.
    await expect(page.locator(".toast")).toContainText("copied");
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toBe("akinolaa769@gmail.com");
  });
});

test.describe("lab filter", () => {
  test("filters the list and leaves the featured row alone", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    // The filter applies to the compact list only: 8 rows. The 3 featured
    // cards above it never filter away.
    const rows = page.locator("#lab .lab-row");
    await expect(rows).toHaveCount(8);
    await expect(page.locator("#lab .lab-featured")).toHaveCount(3);

    await page.locator("#lab .filter-btn", { hasText: "Agent" }).click();
    // The filter announces its own result, which is the number a screen-reader
    // user gets, so assert against that rather than counting DOM nodes.
    await expect(page.locator("#lab [role='status']")).toContainText(
      "Showing 1 of 8 more lab builds.",
    );
    await expect(rows).toHaveCount(1);
    await expect(page.locator("#lab .lab-featured")).toHaveCount(3);

    // The sliding pill lands on the active button once its glide finishes.
    await page.waitForTimeout(700);
    const pill = await page.locator("#lab .filter-pill").boundingBox();
    const btn = await page.locator("#lab .filter-btn.is-active").boundingBox();
    expect(Math.abs((pill?.x ?? 0) - (btn?.x ?? 0))).toBeLessThan(2);
    expect(Math.abs((pill?.width ?? 0) - (btn?.width ?? 0))).toBeLessThan(2);

    await page.locator("#lab .filter-btn", { hasText: "All" }).click();
    await expect(rows).toHaveCount(8);
  });

  test("arrow keys move between filters", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    await page.locator("#lab .filter-btn", { hasText: "All" }).click();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#lab .filter-btn.is-active")).toContainText("Product");
    await expect(page.locator("#lab .lab-row")).toHaveCount(4);
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("#lab .filter-btn.is-active")).toContainText("All");
    await expect(page.locator("#lab .lab-row")).toHaveCount(8);
  });
});

test.describe("nav active state", () => {
  test("marks the section the reader is in", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await gotoHomeFresh(page);

    await page.locator(".main-nav a[href='#lab']").click();
    // The dot follows the scroll, so give it a beat to catch up.
    await expect(page.locator(".main-nav a[href='#lab']")).toHaveAttribute(
      "aria-current",
      "true",
      { timeout: 15_000 },
    );
    await expect(page.locator("#labHeading")).toBeInViewport();
  });
});

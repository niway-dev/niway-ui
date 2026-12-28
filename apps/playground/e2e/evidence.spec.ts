import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { dialogContent, fruitSelect, scopedSelect, selectPopup, setTheme } from "./helpers";

// Screenshots are opt-in: set EVIDENCE_DIR to capture the PR evidence frames.
// `bun run --cwd apps/playground e2e` without it skips this file.
const evidenceDir = process.env.EVIDENCE_DIR ? path.resolve(process.env.EVIDENCE_DIR) : null;

const snap = async (page: Page, name: string) => {
  if (evidenceDir === null) throw new Error("EVIDENCE_DIR is not set");
  // Let the 160 ms enter/exit transitions finish before the frame.
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(evidenceDir, name) });
};

test.beforeEach(async ({ page }) => {
  test.skip(evidenceDir === null, "set EVIDENCE_DIR to capture the PR screenshots");
  mkdirSync(evidenceDir ?? ".", { recursive: true });
  await page.goto("/");
});

test("button variants, light and dark", async ({ page }) => {
  const buttons = page.locator('section[aria-labelledby="buttons-heading"]');
  await buttons.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  if (evidenceDir === null) return;
  await buttons.screenshot({ path: path.join(evidenceDir, "buttons-light.png") });
  await setTheme(page, "dark");
  await page.waitForTimeout(200);
  await buttons.screenshot({ path: path.join(evidenceDir, "buttons-dark.png") });
});

test("dialog open, light and dark", async ({ page }) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  await expect(dialogContent(page)).toBeVisible();
  await snap(page, "dialog-open-light.png");

  await page.keyboard.press("Escape");
  await setTheme(page, "dark");
  await page.getByRole("button", { name: "Open dialog" }).click();
  await expect(dialogContent(page)).toBeVisible();
  await snap(page, "dialog-open-dark.png");
});

test("select open inside the dialog with an item highlighted, light and dark", async ({ page }) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  await fruitSelect(page).click();
  await page.waitForTimeout(250);
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Cherry" })).toHaveAttribute("data-highlighted");
  await snap(page, "select-in-dialog-light.png");

  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await setTheme(page, "dark");
  await page.getByRole("button", { name: "Open dialog" }).click();
  await fruitSelect(page).click();
  await page.waitForTimeout(250);
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Cherry" })).toHaveAttribute("data-highlighted");
  await snap(page, "select-in-dialog-dark.png");
});

test("theme switched while the dialog and select are open", async ({ page }) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  await fruitSelect(page).click();
  await page.waitForTimeout(250);
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Cherry" })).toHaveAttribute("data-highlighted");
  await snap(page, "before-switch-light.png");

  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect
    .poll(() => selectPopup(page).evaluate((element) => getComputedStyle(element).backgroundColor))
    .toBe("rgb(24, 24, 27)");
  await snap(page, "switched-theme-while-open.png");
});

test("scoped theme override keeps the overridden colour in its portaled select", async ({
  page,
}) => {
  const section = page.locator('section[aria-labelledby="scoped-heading"]');
  await section.scrollIntoViewIfNeeded();
  await scopedSelect(page).click();
  await expect(selectPopup(page)).toBeVisible();
  await snap(page, "scoped-theme.png");
});

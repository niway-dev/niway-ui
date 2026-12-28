import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { dialogContent, fruitSelect, scopedSelect, selectPopup, setTheme, tabTo } from "./helpers";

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

test("form fields and checkbox states, light and dark", async ({ page }) => {
  const section = page.locator('section[aria-labelledby="forms-heading"]');
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await section.screenshot({ path: path.join(evidenceDir ?? ".", "forms-states-light.png") });

  const invalidCheckbox = page.getByRole("checkbox", { name: "Accept terms (invalid)" });
  expect(await tabTo(page, invalidCheckbox)).toBe(true);
  await page.waitForTimeout(200);
  await section.screenshot({
    path: path.join(evidenceDir ?? ".", "forms-invalid-focus-light.png"),
  });

  await setTheme(page, "dark");
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await section.screenshot({ path: path.join(evidenceDir ?? ".", "forms-states-dark.png") });

  expect(await tabTo(page, invalidCheckbox)).toBe(true);
  await page.waitForTimeout(200);
  await section.screenshot({ path: path.join(evidenceDir ?? ".", "forms-invalid-focus-dark.png") });
});

test("dropdown menu open with a highlighted destructive item, light and dark", async ({ page }) => {
  const section = page.locator('section[aria-labelledby="dropdown-heading"]');
  await section.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]:visible');
  await expect(menu).toBeVisible();
  await page.getByRole("menuitem", { name: "Delete" }).hover();
  await expect(page.getByRole("menuitem", { name: "Delete" })).toHaveAttribute(
    "data-highlighted",
    "",
  );
  await snap(page, "dropdown-open-light.png");

  await page.keyboard.press("Escape");
  await setTheme(page, "dark");
  await section.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(menu).toBeVisible();
  await page.getByRole("menuitem", { name: "Delete" }).hover();
  await expect(page.getByRole("menuitem", { name: "Delete" })).toHaveAttribute(
    "data-highlighted",
    "",
  );
  await snap(page, "dropdown-open-dark.png");
});

test("theme switched while the dropdown menu is open", async ({ page }) => {
  const section = page.locator('section[aria-labelledby="dropdown-heading"]');
  await section.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]:visible');
  await expect(menu).toBeVisible();
  await page.getByRole("menuitem", { name: "Profile" }).hover();
  await expect(page.getByRole("menuitem", { name: "Profile" })).toHaveAttribute(
    "data-highlighted",
    "",
  );
  await snap(page, "dropdown-theme-switch-before.png");

  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect
    .poll(() => menu.evaluate((element) => getComputedStyle(element).backgroundColor))
    .toBe("rgb(24, 24, 27)");
  await snap(page, "dropdown-theme-switch-after.png");
});

test("dropdown menu inside a dialog, light and dark", async ({ page }) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  await expect(dialogContent(page)).toBeVisible();
  await page.getByRole("button", { name: "Dialog menu" }).click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]:visible');
  await expect(menu).toBeVisible();
  await page.getByRole("menuitem", { name: "Delete" }).hover();
  await expect(page.getByRole("menuitem", { name: "Delete" })).toHaveAttribute(
    "data-highlighted",
    "",
  );
  await snap(page, "dropdown-in-dialog-light.png");

  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await setTheme(page, "dark");
  await page.getByRole("button", { name: "Open dialog" }).click();
  await page.getByRole("button", { name: "Dialog menu" }).click();
  await expect(menu).toBeVisible();
  await page.getByRole("menuitem", { name: "Delete" }).hover();
  await expect(page.getByRole("menuitem", { name: "Delete" })).toHaveAttribute(
    "data-highlighted",
    "",
  );
  await snap(page, "dropdown-in-dialog-dark.png");
});

test("toast rich colours light and dark, and theme switched while open", async ({ page }) => {
  await page.getByRole("button", { name: "Success toast", exact: true }).click();
  await page.getByRole("button", { name: "Error toast with action" }).click();
  await expect(page.locator('[data-slot="toast"]')).toHaveCount(2);
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await snap(page, "toast-theme-switch-before.png");

  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect
    .poll(() =>
      page
        .locator('[data-slot="toast"] [data-slot="toast-title"]')
        .first()
        .evaluate((element) => getComputedStyle(element).color),
    )
    .toBe("rgb(250, 250, 250)");
  await snap(page, "toast-theme-switch-after.png");
});

test("toast light and dark frames", async ({ page }) => {
  await page.getByRole("button", { name: "Success toast", exact: true }).click();
  const toast = page.locator('[data-slot="toast"]').filter({ hasText: "Changes saved" });
  await expect(toast).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await snap(page, "toast-light.png");

  await page.reload();
  await setTheme(page, "dark");
  await page.getByRole("button", { name: "Success toast", exact: true }).click();
  await expect(toast).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await snap(page, "toast-dark.png");
});

test("badge, card, table, empty, spinner and skeleton in light and dark", async ({ page }) => {
  const section = page.locator('section[aria-labelledby="display-heading"]');
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await section.screenshot({ path: path.join(evidenceDir ?? ".", "display-light.png") });

  await setTheme(page, "dark");
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await section.screenshot({ path: path.join(evidenceDir ?? ".", "display-dark.png") });
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { fruitSelect, selectPopup } from "./helpers";

const seriousOrCritical = async (page: Page) => {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => node.target.join(" ")),
    }));
};

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("no serious or critical axe violations on the page, closed", async ({ page }) => {
  expect(await seriousOrCritical(page)).toEqual([]);
});

test("no serious or critical axe violations with the dialog and select open", async ({ page }) => {
  const dialog = page.locator('[data-slot="dialog-content"]');
  await page.getByRole("button", { name: "Open dialog" }).click();
  await expect(dialog).toBeVisible();
  // Contrast is measured on the settled overlay: data-starting-style clears
  // when the transition starts, so wait until the fade has finished (opacity 1).
  await expect
    .poll(() => dialog.evaluate((element) => getComputedStyle(element).opacity))
    .toBe("1");
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  expect(await seriousOrCritical(page)).toEqual([]);

  await fruitSelect(page).click();
  const popup = selectPopup(page);
  await expect(popup).toBeVisible();
  await expect.poll(() => popup.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  expect(await seriousOrCritical(page)).toEqual([]);
});

test("no serious or critical axe violations in dark mode with the menu open and a toast on screen", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  // Let the 120 ms color transitions settle before axe reads colours.
  await page.waitForTimeout(300);

  await page.getByRole("button", { name: "Error toast with action" }).click();
  const toast = page.locator('[data-slot="toast"]').filter({ hasText: "Could not save" });
  await expect(toast).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);

  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]:visible');
  await expect(menu).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => menu.locator("[data-highlighted]").count()).toBeGreaterThan(0);
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await expect.poll(() => menu.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
  await expect(toast).toBeVisible();
  expect(await seriousOrCritical(page)).toEqual([]);
});

test("no serious or critical axe violations with the menu, invalid fields and a toast", async ({
  page,
}) => {
  // Invalid and disabled fields, checkboxes and the display sections are on the page already.
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]:visible');
  await expect(menu).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => menu.locator("[data-highlighted]").count()).toBeGreaterThan(0);
  // Contrast is read on the settled popup: wait for the enter transition to finish.
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await expect.poll(() => menu.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
  expect(await seriousOrCritical(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  await page.getByRole("button", { name: "Error toast with action" }).click();
  const toast = page.locator('[data-slot="toast"]').filter({ hasText: "Could not save" });
  await expect(toast).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await toast.hover();
  expect(await seriousOrCritical(page)).toEqual([]);
});

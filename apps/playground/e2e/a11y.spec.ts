import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { fruitSelect, selectPopup } from "./helpers";

const seriousOrCritical = async (page: Page, include?: string) => {
  let builder = new AxeBuilder({ page });
  if (include) builder = builder.include(include);
  const results = await builder.analyze();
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
  await page.getByRole("button", { name: "Open dialog" }).click();
  await expect(page.locator('[data-slot="dialog-content"]')).toBeVisible();
  // Contrast is measured on the settled overlay, not mid fade-in.
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  expect(await seriousOrCritical(page)).toEqual([]);

  await fruitSelect(page).click();
  await expect(selectPopup(page)).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  expect(await seriousOrCritical(page)).toEqual([]);
});

test("no serious or critical axe violations in dark mode", async ({ page }) => {
  await page.getByRole("button", { name: "Dark", exact: true }).click();
  expect(await seriousOrCritical(page)).toEqual([]);
});

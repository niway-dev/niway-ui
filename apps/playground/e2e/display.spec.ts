import { expect, test } from "@playwright/test";
import { backgroundColor, borderColor, color } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("Badge variants render distinct computed colours and an outline border", async ({ page }) => {
  const section = page.locator('section[aria-labelledby="display-heading"]');
  const defaultBadge = section.locator('[data-slot="badge"][data-variant="default"]').first();
  const secondary = section.locator('[data-slot="badge"][data-variant="secondary"]').first();
  const destructive = section.locator('[data-slot="badge"][data-variant="destructive"]');
  const outline = section.locator('[data-slot="badge"][data-variant="outline"]').first();
  const ghost = section.locator('[data-slot="badge"][data-variant="ghost"]');
  const link = section.locator('[data-slot="badge"][data-variant="link"]');

  expect(await backgroundColor(defaultBadge)).toBe("rgb(24, 24, 27)");
  expect(await color(defaultBadge)).toBe("rgb(250, 250, 250)");
  expect(await backgroundColor(secondary)).toBe("rgb(244, 244, 245)");
  expect(await color(destructive)).toBe("rgb(185, 28, 28)");
  expect(await backgroundColor(outline)).toBe("rgba(0, 0, 0, 0)");
  expect(await borderColor(outline)).toBe("rgb(228, 228, 231)");
  expect(await backgroundColor(ghost)).toBe("rgba(0, 0, 0, 0)");
  expect(await color(link)).toBe("rgb(24, 24, 27)");
  expect(await backgroundColor(link)).toBe("rgba(0, 0, 0, 0)");

  const linked = section.getByRole("link", { name: "Linked badge" });
  expect(await linked.evaluate((element) => getComputedStyle(element).textDecorationLine)).toBe(
    "none",
  );
  await link.hover();
  await page.waitForTimeout(150);
  expect(await link.evaluate((element) => getComputedStyle(element).textDecorationLine)).toBe(
    "underline",
  );
});

test("Card parts render with card surface colours and a separated footer", async ({ page }) => {
  const card = page.locator('[data-slot="card"]').first();
  await expect(card).toBeVisible();
  expect(await backgroundColor(card)).toBe("rgb(255, 255, 255)");
  await expect(card.locator('[data-slot="card-header"]')).toBeVisible();
  await expect(card.locator('[data-slot="card-title"]')).toHaveText("Starter plan");
  await expect(card.locator('[data-slot="card-description"]')).toBeVisible();
  await expect(card.locator('[data-slot="card-action"]')).toBeVisible();
  await expect(card.locator('[data-slot="card-content"]')).toBeVisible();
  const footer = card.locator('[data-slot="card-footer"]');
  await expect(footer).toBeVisible();
  expect(await footer.evaluate((element) => getComputedStyle(element).borderTopStyle)).toBe(
    "solid",
  );
});

test("Spinner and Skeleton animate normally and are marked appropriately for assistive tech", async ({
  page,
}) => {
  const spinner = page.getByRole("status", { name: "Loading" });
  await expect(spinner).toBeVisible();
  const spinnerAnimation = await spinner.evaluate(
    (element) => getComputedStyle(element).animationName,
  );
  expect(spinnerAnimation).not.toBe("none");
  expect(await spinner.evaluate((element) => getComputedStyle(element).animationDuration)).toBe(
    "1s",
  );

  const skeletons = page.locator('[data-slot="skeleton"]');
  await expect(skeletons.first()).toHaveAttribute("aria-hidden", "true");
  const skeletonSweep = await skeletons.first().evaluate((element) => {
    const pseudo = getComputedStyle(element, "::after");
    return { animationName: pseudo.animationName, opacity: pseudo.opacity };
  });
  expect(skeletonSweep.animationName).not.toBe("none");
  expect(Number(skeletonSweep.opacity)).toBeCloseTo(0.06, 2);
  // A bare Skeleton has a visible default height; the avatar overrides it.
  expect(await skeletons.nth(1).evaluate((element) => element.getBoundingClientRect().height)).toBe(
    16,
  );
  expect(
    await skeletons.first().evaluate((element) => element.getBoundingClientRect().height),
  ).toBe(32);
});

test("Table exposes semantic structure, row hover and selected data-state styling", async ({
  page,
}) => {
  const table = page.getByRole("table", { name: "Team members" });
  await expect(table).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Name" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Ada Lovelace" })).toBeVisible();

  const normalRow = page.getByRole("row", { name: /Ada Lovelace/ });
  const selectedRow = page.getByRole("row", { name: /Grace Hopper/ });
  expect(await backgroundColor(normalRow)).toBe("rgba(0, 0, 0, 0)");
  expect(await backgroundColor(selectedRow)).toBe("rgb(244, 244, 245)");

  await normalRow.hover();
  await page.waitForTimeout(200);
  expect(await backgroundColor(normalRow)).not.toBe("rgba(0, 0, 0, 0)");
});

test("Separator and Empty render their visual and semantic states", async ({ page }) => {
  const section = page.locator('section[aria-labelledby="display-heading"]');
  const separators = section.getByRole("separator");
  await expect(separators).toHaveCount(2);
  await expect(separators.nth(0)).toHaveAttribute("aria-orientation", "horizontal");
  await expect(separators.nth(1)).toHaveAttribute("aria-orientation", "vertical");
  expect(
    await separators.nth(0).evaluate((element) => element.getBoundingClientRect().height),
  ).toBe(1);
  expect(await separators.nth(1).evaluate((element) => element.getBoundingClientRect().width)).toBe(
    1,
  );

  const empty = page.locator('[data-slot="empty"]');
  await expect(empty).toBeVisible();
  expect(await empty.evaluate((element) => getComputedStyle(element).borderStyle)).toBe("dashed");
  await expect(empty.locator('[data-slot="empty-title"]')).toHaveText("No todos yet");
  await expect(empty.locator('[data-slot="empty-description"]')).toBeVisible();
  await expect(empty.locator('[data-slot="empty-icon"]')).toBeVisible();
});

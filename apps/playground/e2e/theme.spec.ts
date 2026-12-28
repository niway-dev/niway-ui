import { expect, test } from "@playwright/test";
import {
  backgroundColor,
  dialogContent,
  frameworkSelect,
  fruitSelect,
  rootVariable,
  scopedSelect,
  selectPopup,
  setTheme,
} from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("portaled dialog and select keep the theme switched while they are open", async ({ page }) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  await fruitSelect(page).click();
  const dialog = dialogContent(page);
  const popup = selectPopup(page);
  const banana = page.getByRole("option", { name: "Banana" });
  await expect(dialog).toBeVisible();
  await expect(popup).toBeVisible();
  await expect(banana).toHaveAttribute("data-highlighted");

  // Light: popovers are white, the highlighted row is --accent.
  expect(await rootVariable(page, "--popover")).toBe("#ffffff");
  expect(await backgroundColor(dialog)).toBe("rgb(255, 255, 255)");
  expect(await backgroundColor(popup)).toBe("rgb(255, 255, 255)");
  expect(await backgroundColor(banana)).toBe("rgb(244, 244, 245)");

  // Switch to dark through [data-theme="dark"] while both portals are open.
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect.poll(() => rootVariable(page, "--popover")).toBe("#18181b");
  expect(await backgroundColor(dialog)).toBe("rgb(24, 24, 27)");
  expect(await backgroundColor(popup)).toBe("rgb(24, 24, 27)");
  expect(await backgroundColor(banana)).toBe("rgb(39, 39, 42)");
  const overlay = await page.evaluate(() => {
    const element = document.querySelector('[data-slot="dialog-overlay"]');
    if (!element) return null;
    const computed = getComputedStyle(element);
    return { colorScheme: computed.colorScheme, backgroundColor: computed.backgroundColor };
  });
  expect(overlay).toEqual({ colorScheme: "dark", backgroundColor: "rgba(0, 0, 0, 0.65)" });

  // The .dark class is the other supported switch and gives the same result.
  await page.evaluate(() => {
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.classList.add("dark");
  });
  await expect.poll(() => rootVariable(page, "--popover")).toBe("#18181b");
  expect(await backgroundColor(popup)).toBe("rgb(24, 24, 27)");

  // And [data-theme="light"] switches back to light.
  await page.evaluate(() => {
    document.documentElement.classList.remove("dark");
    document.documentElement.setAttribute("data-theme", "light");
  });
  await expect.poll(() => rootVariable(page, "--popover")).toBe("#ffffff");
  expect(await backgroundColor(popup)).toBe("rgb(255, 255, 255)");
});

test("system mode follows prefers-color-scheme and an explicit mode overrides it", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await setTheme(page, "system");
  await expect.poll(() => rootVariable(page, "--background")).toBe("#09090b");
  await setTheme(page, "light");
  await expect.poll(() => rootVariable(page, "--background")).toBe("#ffffff");

  await page.emulateMedia({ colorScheme: "light" });
  await setTheme(page, "system");
  await expect.poll(() => rootVariable(page, "--background")).toBe("#ffffff");
  await setTheme(page, "dark");
  await expect.poll(() => rootVariable(page, "--background")).toBe("#09090b");
});

test("a scoped inline --primary override reaches a portaled select through container", async ({
  page,
}) => {
  // The default select portals to <body>: its indicator reads the root --primary.
  await frameworkSelect(page).click();
  const defaultIndicator = page
    .getByRole("option", { name: "React 19" })
    .locator('[data-slot="select-item-indicator"]');
  await expect(defaultIndicator).toBeVisible();
  expect(await defaultIndicator.evaluate((element) => getComputedStyle(element).color)).toBe(
    "rgb(24, 24, 27)",
  );
  await page.keyboard.press("Escape");
  await expect(selectPopup(page)).toBeHidden();

  // The scoped select portals into the box that sets --primary inline.
  await scopedSelect(page).click();
  const popup = selectPopup(page);
  await expect(popup).toBeVisible();
  const inScope = await page.evaluate(() => {
    const container = document.getElementById("scoped-theme");
    const content = document.querySelector('[data-slot="select-content"]');
    return Boolean(container && content && container.contains(content));
  });
  expect(inScope).toBe(true);

  // The scope overrides --primary and --accent-foreground with two different
  // colours, so the indicator colour can only come from --primary.
  const scopedOption = page.getByRole("option", { name: "React 19" });
  const indicator = scopedOption.locator('[data-slot="select-item-indicator"]');
  await expect(indicator).toBeVisible();
  expect(await indicator.evaluate((element) => getComputedStyle(element).color)).toBe(
    "rgb(220, 38, 38)",
  );
  await expect(scopedOption).toHaveAttribute("data-highlighted");
  expect(await scopedOption.evaluate((element) => getComputedStyle(element).color)).toBe(
    "rgb(5, 150, 105)",
  );
});

test("portaled dropdown menu and toast repaint when the theme changes while open", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]:visible');
  await expect(menu).toBeVisible();
  await page.keyboard.press("ArrowDown");
  const highlighted = menu.locator("[data-highlighted]").first();
  await expect(highlighted).toBeVisible();

  expect(await backgroundColor(menu)).toBe("rgb(255, 255, 255)");
  expect(await backgroundColor(highlighted)).toBe("rgb(244, 244, 245)");

  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect.poll(() => backgroundColor(menu)).toBe("rgb(24, 24, 27)");
  expect(await backgroundColor(highlighted)).toBe("rgb(39, 39, 42)");
  expect(await highlighted.evaluate((element) => getComputedStyle(element).color)).toBe(
    "rgb(250, 250, 250)",
  );

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  await page.getByRole("button", { name: "Success toast", exact: true }).click();
  const toast = page.locator('[data-slot="toast"]').filter({ hasText: "Changes saved" });
  await expect(toast).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  const toastLight = await backgroundColor(toast);
  const titleLight = await toast
    .locator('[data-slot="toast-title"]')
    .evaluate((element) => getComputedStyle(element).color);
  expect(titleLight).toBe("rgb(9, 9, 11)");

  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect
    .poll(() =>
      toast
        .locator('[data-slot="toast-title"]')
        .evaluate((element) => getComputedStyle(element).color),
    )
    .toBe("rgb(250, 250, 250)");
  expect(await backgroundColor(toast)).not.toBe(toastLight);
  await expect(toast).toBeVisible();
});

test("a dropdown menu mounted through container inherits a scoped --primary override", async ({
  page,
}) => {
  const section = page.locator('section[aria-labelledby="scoped-heading"]');
  await section.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Scoped menu" }).click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]:visible');
  await expect(menu).toBeVisible();

  const inScope = await page.evaluate(() => {
    const scope = document.getElementById("scoped-theme");
    const content = document.querySelector('[data-slot="dropdown-menu-content"]');
    return Boolean(scope && content && scope.contains(content));
  });
  expect(inScope).toBe(true);

  const item = page.getByRole("menuitemcheckbox", { name: "Scoped item" });
  await expect(item).toHaveAttribute("aria-checked", "true");
  const indicator = item.locator('[data-slot="dropdown-menu-checkbox-item-indicator"]');
  await expect(indicator).toBeVisible();
  expect(await indicator.evaluate((element) => getComputedStyle(element).color)).toBe(
    "rgb(220, 38, 38)",
  );
});

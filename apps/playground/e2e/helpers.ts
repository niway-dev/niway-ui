import { expect, type Locator, type Page } from "@playwright/test";

/** The dialog popup (portaled to <body>). */
export const dialogContent = (page: Page) => page.locator('[data-slot="dialog-content"]');

/** The select trigger inside the dialog. */
export const fruitSelect = (page: Page) => page.getByRole("combobox", { name: "Favorite fruit" });

export const frameworkSelect = (page: Page) => page.getByRole("combobox", { name: "Framework" });

export const scopedSelect = (page: Page) => page.getByRole("combobox", { name: "Scoped select" });

/** The open select popup (Base UI leaves a closed one mounted with data-closed). */
export const selectPopup = (page: Page) => page.locator('[data-slot="select-content"][data-open]');

const themeLabels = { dark: "Dark", light: "Light", system: "System" } as const;

export async function setTheme(page: Page, mode: "light" | "dark" | "system") {
  await page.getByRole("button", { name: themeLabels[mode], exact: true }).click();
  const html = page.locator("html");
  if (mode === "system") {
    await expect(html).not.toHaveAttribute("data-theme");
  } else {
    await expect(html).toHaveAttribute("data-theme", mode);
  }
}

export const backgroundColor = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).backgroundColor);

export const borderColor = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).borderTopColor);

export const color = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).color);

/**
 * Moves focus with real Tab presses from the top of the document until the
 * locator is the active element. Returns whether it was reached within the
 * press budget; the caller asserts on the result.
 */
export async function tabTo(page: Page, locator: Locator, maxPresses = 140) {
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });
  for (let press = 0; press < maxPresses; press++) {
    await page.keyboard.press("Tab");
    if (await locator.evaluate((element) => document.activeElement === element)) return true;
  }
  return false;
}

/** Reads a custom property off <html> and trims the leading space some browsers keep. */
export const rootVariable = (page: Page, name: string) =>
  page.evaluate(
    (variable) => getComputedStyle(document.documentElement).getPropertyValue(variable).trim(),
    name,
  );

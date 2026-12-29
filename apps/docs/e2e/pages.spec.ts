import { expect, test } from "@playwright/test";
import {
  axeViolations,
  components,
  demo,
  demoSource,
  pageCommands,
  pages,
  visit,
  watchErrors,
} from "./helpers";

for (const { path, heading } of pages) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} loads without errors and is axe clean, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      const errors = watchErrors(page);
      await visit(page, path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
      expect(await axeViolations(page)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test(`${path} fits a phone screen and is axe clean there`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await visit(page, path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await page.locator("summary", { hasText: "Menu" }).click();
    await expect(page.getByRole("navigation", { name: "Documentation" })).toHaveCount(1);
    expect(await axeViolations(page)).toEqual([]);
  });
}

for (const { name, title } of components) {
  test(`${title}: the usage code is the demo that runs`, async ({ page }) => {
    await visit(page, `/components/${name}/`);
    await expect(demo(page)).toBeVisible();
    const shown = await page.locator("#usage ~ pre.astro-code").first().innerText();
    expect(shown.trimEnd()).toBe(demoSource(name).trimEnd());
    const commands = await page.locator("#installation ~ pre.astro-code").first().innerText();
    expect(commands.trimEnd()).toBe(pageCommands(name));
  });
}

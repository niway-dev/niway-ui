import { expect, test, type Locator, type Page } from "@playwright/test";
import { demo, visit } from "./helpers";

/*
 * Forced colors removes box-shadows. A theme that draws its edges and focus rings
 * with them alone has to get a real border and outline in that mode.
 */

const fields: { path: string; control: (page: Page) => Locator }[] = [
  { path: "input", control: (page) => demo(page).getByRole("textbox").first() },
  { path: "textarea", control: (page) => demo(page).getByRole("textbox").first() },
  { path: "select", control: (page) => demo(page).getByRole("combobox", { name: "Stack" }) },
  { path: "combobox", control: (page) => demo(page).getByRole("combobox", { name: "Country" }) },
  {
    path: "combobox",
    control: (page) => demo(page).locator('[data-slot="combobox-chips"]'),
  },
  { path: "drawer-select", control: (page) => demo(page).getByRole("combobox", { name: "Plan" }) },
];

const edges = (locator: Locator) =>
  locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return [
      style.borderTopWidth,
      style.borderRightWidth,
      style.borderBottomWidth,
      style.borderLeftWidth,
    ];
  });

const outline = (locator: Locator) =>
  locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return style.outlineStyle === "none" ? "0px" : style.outlineWidth;
  });

/** Focus by keyboard, so `:focus-visible` applies to buttons too. */
async function focus(page: Page, control: Locator) {
  const target =
    (await control.getAttribute("data-slot")) === "combobox-chips"
      ? control.locator("input")
      : control;
  await target.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(target).toBeFocused();
}

const useTheme = (page: Page, theme: string) =>
  page.addInitScript((id) => localStorage.setItem("niway-style", id), theme);

const cases = [
  // These two draw no border: forced colors has to add one, and an outline on focus.
  { theme: "pixel-art", rest: "0px", border: "2px", focusOutline: "2px" },
  { theme: "cut-paper", rest: "0px", border: "2px", focusOutline: "2px" },
  // A theme with borders, and the default, draw what they drew before.
  { theme: "default", rest: "1px", border: "1px", focusOutline: "0px" },
  { theme: "neobrutalism", rest: "2px", border: "2px", focusOutline: "0px" },
];

for (const { theme, rest, border, focusOutline } of cases) {
  test.describe(`${theme} in forced colors`, () => {
    test.beforeEach(async ({ page }) => {
      if (theme !== "default") await useTheme(page, theme);
    });

    for (const [index, { path, control }] of fields.entries()) {
      test(`${path} field ${index} keeps an edge and its focus indicator`, async ({ page }) => {
        await visit(page, `/components/${path}/`);
        const field = control(page);
        expect(await edges(field)).toEqual([rest, rest, rest, rest]);
        await page.emulateMedia({ forcedColors: "active" });
        expect(await edges(field)).toEqual([border, border, border, border]);
        expect(await outline(field)).toBe("0px");
        await focus(page, field);
        await expect.poll(() => outline(field)).toBe(focusOutline);
      });
    }

    // The box is the wrapper's, so it alone takes the edge and the outline.
    test("input-group keeps an edge and one focus outline", async ({ page }) => {
      await visit(page, "/components/input-group/");
      const input = demo(page).getByRole("textbox", { name: "Per-PR budget" });
      const box = demo(page).locator('[data-slot="input-group"]').first();
      expect(await edges(box)).toEqual([rest, rest, rest, rest]);
      await page.emulateMedia({ forcedColors: "active" });
      expect(await edges(box)).toEqual([border, border, border, border]);
      expect(await outline(box)).toBe("0px");
      await focus(page, input);
      await expect.poll(() => outline(box)).toBe("2px");
      expect(await outline(input)).toBe("0px");
    });

    test("card keeps an edge", async ({ page }) => {
      await visit(page, "/components/card/");
      const card = demo(page).locator('[data-slot="card"]').first();
      expect(await edges(card)).toEqual([rest, rest, rest, rest]);
      await page.emulateMedia({ forcedColors: "active" });
      expect(await edges(card)).toEqual([border, border, border, border]);
    });
  });
}

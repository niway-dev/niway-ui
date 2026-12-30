import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { dialogContent, setTheme } from "./helpers";

/*
 * The second theme sets token values only, so everything here is what the same
 * installed components compute to with `neobrutalism.css` on top.
 */

const INK = "rgb(14, 14, 16)";
const YELLOW = "rgb(255, 230, 0)";

const pickStyle = async (page: Page, name: "Default theme" | "Neobrutalism") => {
  const button = page.getByRole("button", { name, exact: true });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
};

const section = (page: Page, id: string) =>
  page.locator(`section[aria-labelledby="${id}-heading"]`);

const css = (locator: Locator, property: string) =>
  locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name).trim(),
    property,
  );

/** Buttons transition their shadow and position, so read them once settled. */
const settledCss = async (locator: Locator, property: string, expected: string) => {
  await expect.poll(() => css(locator, property)).toBe(expected);
};

const buttons = (page: Page) => section(page, "buttons");
const primary = (page: Page) => buttons(page).locator('[data-variant="default"]').first();
const secondary = (page: Page) => buttons(page).locator('[data-variant="secondary"]').first();
const card = (page: Page) => page.locator('[data-slot="card"]').first();
const badge = (page: Page) => page.locator('[data-slot="badge"][data-variant="default"]').first();

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("the default theme draws what it drew before the theme tokens existed", async ({ page }) => {
  expect(await css(primary(page), "box-shadow")).toBe("none");
  expect(await css(primary(page), "translate")).toBe("none");
  expect(await css(primary(page), "font-weight")).toBe("500");
  expect(await css(primary(page), "border-top-width")).toBe("1px");
  expect(await css(primary(page), "border-top-color")).toBe("rgba(0, 0, 0, 0)");
  await primary(page).hover();
  expect(await css(primary(page), "box-shadow")).toBe("none");
  expect(await css(badge(page), "border-top-left-radius")).toBe("9999px");
  expect(await css(badge(page), "height")).toBe("20px");
  const checkbox = page.getByRole("checkbox").first();
  expect(await css(checkbox, "width")).toBe("16px");
  expect(await css(page.getByRole("switch").first(), "border-top-left-radius")).toBe("9999px");
  await page.getByRole("button", { name: "Open dialog" }).click();
  await expect(dialogContent(page)).toBeVisible();
  expect(await css(page.locator('[data-slot="dialog-overlay"]'), "backdrop-filter")).toBe(
    "blur(4px)",
  );
});

test("checkbox and skeleton take the reference sizes", async ({ page }) => {
  const hitArea = (locator: Locator) =>
    locator.evaluate((element) => {
      const after = getComputedStyle(element, "::after");
      // `::after` is laid out from the padding box, inside the border.
      const paddingBoxWidth = element.clientWidth;
      const paddingBoxHeight = element.clientHeight;
      return {
        width: paddingBoxWidth - Number.parseFloat(after.left) - Number.parseFloat(after.right),
        height: paddingBoxHeight - Number.parseFloat(after.top) - Number.parseFloat(after.bottom),
        insets: {
          top: after.top,
          right: after.right,
          bottom: after.bottom,
          left: after.left,
        },
      };
    });
  const checkbox = page.getByRole("checkbox", { name: "Checked checkbox", exact: true });
  const skeleton = page
    .locator('section[aria-labelledby="display-heading"] [data-slot="skeleton"]')
    .nth(1);
  expect(await css(checkbox, "width")).toBe("16px");
  expect(await css(checkbox, "height")).toBe("16px");
  expect(await hitArea(checkbox)).toEqual({
    width: 38,
    height: 30,
    insets: { top: "-8px", right: "-12px", bottom: "-8px", left: "-12px" },
  });
  expect(await css(skeleton, "background-color")).toBe("rgb(244, 244, 245)");
  expect(await css(skeleton, "border-top-left-radius")).toBe("6px");

  await pickStyle(page, "Neobrutalism");
  expect(await css(checkbox, "width")).toBe("26px");
  expect(await css(checkbox, "height")).toBe("26px");
  const neoHitArea = await hitArea(checkbox);
  expect(neoHitArea.width).toBeGreaterThanOrEqual(38);
  expect(neoHitArea.width).toBeLessThanOrEqual(39);
  expect(neoHitArea.height).toBeGreaterThanOrEqual(30);
  expect(neoHitArea.height).toBeLessThanOrEqual(31);
  const icon = checkbox.locator('[data-slot="checkbox-indicator"] svg');
  expect(await css(icon, "width")).toBe("16px");
  expect(await css(icon, "height")).toBe("16px");
  expect(await css(icon, "stroke-width")).toBe("3.6px");
  expect(await css(skeleton, "background-color")).toBe("rgb(236, 235, 230)");
  expect(await css(skeleton, "border-top-left-radius")).toBe("3px");

  await setTheme(page, "dark");
  expect(await css(skeleton, "background-color")).toBe("rgb(32, 32, 36)");
});

test("thick ink borders, small radii and hard shadows in light", async ({ page }) => {
  await pickStyle(page, "Neobrutalism");

  await settledCss(primary(page), "background-color", YELLOW);
  expect(await css(primary(page), "border-top-width")).toBe("2px");
  expect(await css(primary(page), "border-top-color")).toBe("rgb(6, 6, 7)");
  expect(await css(primary(page), "border-top-left-radius")).toBe("4px");
  expect(await css(primary(page), "font-weight")).toBe("800");
  await settledCss(primary(page), "box-shadow", `${INK} 5px 5px 0px 0px`);
  expect(await css(secondary(page), "border-top-color")).toBe(INK);

  expect(await css(card(page), "border-top-width")).toBe("2px");
  expect(await css(card(page), "border-top-left-radius")).toBe("4px");
  expect(await css(card(page), "box-shadow")).toBe(`${INK} 5px 5px 0px 0px`);

  expect(await css(badge(page), "border-top-left-radius")).toBe("3px");
  expect(await css(badge(page), "height")).toBe("23px");
  // Switches stay pills; only badges go square.
  const toggle = page.getByRole("switch").first();
  expect(await css(toggle, "border-top-left-radius")).toBe("9999px");

  await page.getByRole("button", { name: "Open dialog" }).click();
  const dialog = dialogContent(page);
  await expect(dialog).toBeVisible();
  expect(await css(dialog, "border-top-width")).toBe("2px");
  expect(await css(dialog, "border-top-color")).toBe(INK);
  expect(await css(dialog, "box-shadow")).toBe(`${INK} 10px 10px 0px 0px`);
  expect(await css(page.locator('[data-slot="dialog-overlay"]'), "backdrop-filter")).toBe(
    "blur(0px)",
  );
});

test("a button sinks into its shadow on hover and on press", async ({ page }) => {
  await pickStyle(page, "Neobrutalism");
  const button = primary(page);
  await button.scrollIntoViewIfNeeded();
  await settledCss(button, "box-shadow", `${INK} 5px 5px 0px 0px`);

  await button.hover();
  await settledCss(button, "translate", "2px 2px");
  await settledCss(button, "box-shadow", `${INK} 3px 3px 0px 0px`);

  await page.mouse.down();
  await settledCss(button, "translate", "5px 5px");
  await settledCss(button, "box-shadow", `${INK} 0px 0px 0px 0px`);
  await page.mouse.up();
});

/** The button and its hit area move with a transition; wait until both arrive. */
const settle = (locator: Locator) =>
  locator.evaluate((element) =>
    Promise.all(
      element
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  );

/** A press as a person makes it: arrive, hold while the button moves, let go. */
const press = async (page: Page, button: Locator, x: number, y: number) => {
  await page.mouse.move(0, 0);
  await settle(button);
  await page.mouse.move(x, y);
  await settle(button);
  await page.mouse.down();
  await settle(button);
  await page.mouse.up();
};

/* Every variant and mode in which the theme moves a button. */
const moving = {
  light: ["default", "destructive", "outline", "secondary"],
  dark: ["default"],
} as const;

for (const mode of ["light", "dark"] as const) {
  for (const variant of moving[mode]) {
    test(`a click near any edge of a ${variant} button lands in ${mode}`, async ({ page }) => {
      await pickStyle(page, "Neobrutalism");
      await setTheme(page, mode);
      const button = page.getByTestId(`press-${variant}`);
      const count = page.getByTestId(`press-count-${variant}`);
      await button.scrollIntoViewIfNeeded();
      await settle(button);
      const box = await button.boundingBox();
      if (box === null) throw new Error("the button is not rendered");
      const middleX = box.x + box.width / 2;
      const middleY = box.y + box.height / 2;
      const right = box.x + box.width;
      const bottom = box.y + box.height;

      const inside = [1, 4].flatMap((inset) => [
        { edge: `left +${inset}`, x: box.x + inset, y: middleY },
        { edge: `top +${inset}`, x: middleX, y: box.y + inset },
        { edge: `right -${inset}`, x: right - inset, y: middleY },
        { edge: `bottom -${inset}`, x: middleX, y: bottom - inset },
      ]);
      let landed = 0;
      for (const { edge, x, y } of inside) {
        await press(page, button, x, y);
        landed += 1;
        await expect(count, `click at ${edge}`).toHaveText(String(landed), { timeout: 1000 });
      }

      // The hit area stays still; it does not grow past the resting button.
      await press(page, button, box.x - 1, middleY);
      await press(page, button, middleX, box.y - 1);
      await expect(count).toHaveText(String(landed));
    });
  }
}

test("a disabled button keeps its shadow and does not move", async ({ page }) => {
  await pickStyle(page, "Neobrutalism");
  const disabled = buttons(page).locator('button[data-slot="button"]:disabled').first();
  await disabled.scrollIntoViewIfNeeded();
  // The shadow transitions in with the theme.
  await settledCss(disabled, "box-shadow", `${INK} 5px 5px 0px 0px`);
  await disabled.hover({ force: true });
  expect(await css(disabled, "translate")).toBe("none");
  expect(await css(disabled, "box-shadow")).toBe(`${INK} 5px 5px 0px 0px`);
});

test("dark has light borders, and only the primary button keeps a shadow", async ({ page }) => {
  await pickStyle(page, "Neobrutalism");
  await setTheme(page, "dark");

  await settledCss(primary(page), "box-shadow", `${YELLOW} 5px 5px 0px 0px`);
  await settledCss(secondary(page), "box-shadow", "none");
  await secondary(page).hover();
  expect(await css(secondary(page), "translate")).toBe("0px");
  expect(await css(card(page), "box-shadow")).toBe("none");
  expect(await css(card(page), "border-top-color")).toBe("rgb(232, 232, 237)");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(6, 6, 7)");
});

test("picking the default theme again restores it", async ({ page }) => {
  await pickStyle(page, "Neobrutalism");
  await settledCss(primary(page), "border-top-width", "2px");
  await pickStyle(page, "Default theme");
  await settledCss(primary(page), "border-top-width", "1px");
  await settledCss(primary(page), "box-shadow", "none");
  await settledCss(primary(page), "background-color", "rgb(24, 24, 27)");
});

test("--radius-full reaches the switch, the avatar and, unless overridden, the badge", async ({
  page,
}) => {
  await page.evaluate(() => document.documentElement.style.setProperty("--radius-full", "2px"));
  const avatar = page.locator('[data-slot="avatar"]').first();
  expect(await css(page.getByRole("switch").first(), "border-top-left-radius")).toBe("2px");
  expect(await css(avatar, "border-top-left-radius")).toBe("2px");
  expect(await css(badge(page), "border-top-left-radius")).toBe("2px");
});

for (const mode of ["light", "dark"] as const) {
  test(`no serious or critical axe violations in neobrutalism ${mode}`, async ({ page }) => {
    await pickStyle(page, "Neobrutalism");
    await setTheme(page, mode);
    const violations = async () => {
      await expect(page.locator("[data-starting-style]")).toHaveCount(0);
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter((animation) => animation instanceof CSSTransition)
            .map((animation) => animation.finished.catch(() => undefined)),
        ),
      );
      const results = await new AxeBuilder({ page }).analyze();
      return results.violations
        .filter(({ impact }) => impact === "serious" || impact === "critical")
        .map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.target.join(" ")) }));
    };
    expect(await violations()).toEqual([]);
    await page.getByRole("button", { name: "Open dialog" }).click();
    await expect(dialogContent(page)).toBeVisible();
    await expect.poll(() => css(dialogContent(page), "opacity")).toBe("1");
    expect(await violations()).toEqual([]);
  });
}

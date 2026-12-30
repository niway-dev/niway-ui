import { expect, test, type Locator, type Page } from "@playwright/test";

const css = (locator: Locator, property: string) =>
  locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name).trim(),
    property,
  );

const box = async (locator: Locator) => {
  const bounds = await locator.boundingBox();
  if (bounds === null) throw new Error("not rendered");
  return bounds;
};

const section = (page: Page, id: string) =>
  page.locator(`section[aria-labelledby="${id}-heading"]`);

const pickStyle = async (page: Page, name: "Default theme" | "Neobrutalism") => {
  const button = page.getByRole("button", { name, exact: true });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
};

const scrollTooltips = async (page: Page) => {
  await section(page, "tooltip").evaluate((element) => element.scrollIntoView({ block: "center" }));
};

const openTooltip = async (page: Page, triggerName: string) => {
  const trigger = page.getByRole("button", { name: triggerName, exact: true });
  await trigger.hover();
  const popup = page.locator('[data-slot="tooltip-content"][data-open]');
  await expect(popup).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await page.waitForTimeout(250);
  return { trigger, popup };
};

const closeTooltip = async (page: Page) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('[data-slot="tooltip-content"]')).toHaveCount(0);
};

type Box = Awaited<ReturnType<typeof box>>;

const rotationOf = (side: string, direction: "ltr" | "rtl") => {
  if (side === "top") return "matrix(1, 0, 0, 1";
  if (side === "bottom") return "matrix(-1, 0, 0, -1";
  if (side === "left") return "matrix(0, -1, 1, 0";
  if (side === "right") return "matrix(0, 1, -1, 0";
  if (side === "inline-start") {
    return direction === "rtl" ? "matrix(0, 1, -1, 0" : "matrix(0, -1, 1, 0";
  }
  return direction === "rtl" ? "matrix(0, -1, 1, 0" : "matrix(0, 1, -1, 0";
};

/** The arrow fills the gap between popup and trigger and never overlaps the trigger. */
const expectArrowBetween = (popup: Box, trigger: Box, arrow: Box) => {
  const overlaps =
    arrow.x < trigger.x + trigger.width - 0.5 &&
    arrow.x + arrow.width > trigger.x + 0.5 &&
    arrow.y < trigger.y + trigger.height - 0.5 &&
    arrow.y + arrow.height > trigger.y + 0.5;
  expect(overlaps, "arrow overlaps the trigger").toBe(false);

  const popupAbove = popup.y + popup.height <= trigger.y + 0.5;
  const popupBelow = popup.y >= trigger.y + trigger.height - 0.5;
  const popupLeft = popup.x + popup.width <= trigger.x + 0.5;
  const popupRight = popup.x >= trigger.x + trigger.width - 0.5;
  if (popupAbove) {
    expect(arrow.width).toBe(16);
    expect(arrow.height).toBe(8);
    expect(arrow.y).toBeGreaterThanOrEqual(popup.y + popup.height - 0.5);
    expect(arrow.y + arrow.height).toBeLessThanOrEqual(trigger.y + 0.5);
    expect(arrow.y + arrow.height).toBeGreaterThan(popup.y + popup.height);
  } else if (popupBelow) {
    expect(arrow.width).toBe(16);
    expect(arrow.height).toBe(8);
    expect(arrow.y).toBeGreaterThanOrEqual(trigger.y + trigger.height - 0.5);
    expect(arrow.y + arrow.height).toBeLessThanOrEqual(popup.y + 0.5);
    expect(arrow.y).toBeLessThan(popup.y);
  } else if (popupLeft) {
    expect(arrow.width).toBe(8);
    expect(arrow.height).toBe(16);
    expect(arrow.x).toBeGreaterThanOrEqual(popup.x + popup.width - 0.5);
    expect(arrow.x + arrow.width).toBeLessThanOrEqual(trigger.x + 0.5);
    expect(arrow.x + arrow.width).toBeGreaterThan(popup.x + popup.width);
  } else if (popupRight) {
    expect(arrow.width).toBe(8);
    expect(arrow.height).toBe(16);
    expect(arrow.x).toBeGreaterThanOrEqual(trigger.x + trigger.width - 0.5);
    expect(arrow.x + arrow.width).toBeLessThanOrEqual(popup.x + 0.5);
    expect(arrow.x).toBeLessThan(popup.x);
  } else {
    throw new Error("popup and trigger do not face each other");
  }
};

const expectClose = (actual: number, expected: number, label: string) => {
  expect(Math.abs(actual - expected), label).toBeLessThanOrEqual(0.5);
};

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("the zero-size default arrow keeps the aligned popup offsets unchanged", async ({ page }) => {
  await pickStyle(page, "Default theme");
  await scrollTooltips(page);
  await page.waitForTimeout(300);

  const expected = {
    start: { x: -288, y: -46, width: 320, height: 40 },
    center: { x: -144, y: -46, width: 320, height: 40 },
    end: { x: -288, y: -46, width: 320, height: 40 },
  } as const;

  for (const align of ["start", "center", "end"] as const) {
    const { trigger, popup } = await openTooltip(page, `Align ${align} tooltip`);
    await page.waitForTimeout(350);
    const popupBox = await box(popup);
    const triggerBox = await box(trigger);
    expect(triggerBox.width).toBeLessThan(popupBox.width);
    const relative = {
      x: popupBox.x - triggerBox.x,
      y: popupBox.y - triggerBox.y,
      width: popupBox.width,
      height: popupBox.height,
    };
    for (const key of ["x", "y", "width", "height"] as const) {
      expectClose(relative[key], expected[align][key], `${align} ${key}`);
    }
    expect(await css(popup, "border-top-width")).toBe("0px");
    expect(await css(popup, "line-height")).toBe("16px");
    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
  }
});

test("neobrutalism places the arrow between popup and trigger on every side", async ({ page }) => {
  await pickStyle(page, "Neobrutalism");
  await scrollTooltips(page);
  await page.waitForTimeout(300);

  for (const side of ["top", "bottom", "left", "right", "inline-start", "inline-end"]) {
    const { trigger, popup } = await openTooltip(page, `Side ${side} tooltip`);
    const arrowLocator = popup.locator('[data-slot="tooltip-arrow"]');
    await expect(arrowLocator).toHaveAttribute("data-side", side);
    expect(await css(popup, "line-height")).toBe("19.6px");
    const transform = await arrowLocator
      .locator("svg")
      .evaluate((element) => getComputedStyle(element).transform);
    expect(transform.startsWith(rotationOf(side, "ltr")), `${side}: ${transform}`).toBe(true);
    expectArrowBetween(await box(popup), await box(trigger), await box(arrowLocator));
    await closeTooltip(page);
  }

  for (const side of ["inline-start", "inline-end"] as const) {
    const { trigger, popup } = await openTooltip(page, `RTL side ${side} tooltip`);
    const arrowLocator = popup.locator('[data-slot="tooltip-arrow"]');
    await expect(arrowLocator).toHaveAttribute("data-side", side);
    const transform = await arrowLocator
      .locator("svg")
      .evaluate((element) => getComputedStyle(element).transform);
    expect(transform.startsWith(rotationOf(side, "rtl")), `rtl ${side}: ${transform}`).toBe(true);
    expectArrowBetween(await box(popup), await box(trigger), await box(arrowLocator));
    await closeTooltip(page);
  }
});

test("forced colors keeps checkbox focus and the tooltip edge visible", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  const checkbox = page.getByRole("checkbox", { name: "Email updates", exact: true });
  await checkbox.scrollIntoViewIfNeeded();
  await checkbox.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(checkbox).toBeFocused();
  expect(await css(checkbox, "outline-style")).toBe("solid");
  expect(await css(checkbox, "outline-width")).toBe("2px");
  expect(await css(checkbox, "outline-color")).not.toBe("rgba(0, 0, 0, 0)");

  await scrollTooltips(page);
  await pickStyle(page, "Neobrutalism");
  const { popup } = await openTooltip(page, "Bookmark");
  expect(await css(popup, "border-top-width")).toBe("1px");
  expect(await css(popup, "border-top-style")).toBe("solid");
  const edge = await css(popup, "border-top-color");
  expect(edge).not.toBe("rgba(0, 0, 0, 0)");
  expect(await css(popup, "background-color")).not.toBe(edge);
  const fill = await popup
    .locator('[data-slot="tooltip-arrow"] svg')
    .evaluate((element) => getComputedStyle(element).fill);
  expect(fill).toBe(edge);
});

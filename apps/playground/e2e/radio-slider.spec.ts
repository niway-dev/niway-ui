import { expect, test, type Locator, type Page } from "@playwright/test";
import { setTheme } from "./helpers";

const section = (page: Page, id: string) =>
  page.locator(`section[aria-labelledby="${id}-heading"]`);

const css = (locator: Locator, property: string) =>
  locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name).trim(),
    property,
  );

const box = async (locator: Locator) => {
  const rect = await locator.boundingBox();
  if (rect === null) throw new Error("not rendered");
  return rect;
};

const pickNeobrutalism = async (page: Page) => {
  const button = page.getByRole("button", {
    name: "Neobrutalism",
    exact: true,
  });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
};

/** The slider that holds the thumb input with this name. */
const slider = (page: Page, name: string) =>
  section(page, "slider")
    .locator('[data-slot="slider"]')
    .filter({ has: page.getByRole("slider", { name, exact: true }) });

const part = (root: Locator, name: "control" | "track" | "indicator" | "thumb") =>
  root.locator(`[data-slot="slider-${name}"]`);

/** Whether a point this far from the control's centre lands on the control. */
const hitAt = (locator: Locator, dx: number, dy: number) =>
  locator.evaluate(
    (element, offset) => {
      const rect = element.getBoundingClientRect();
      const hit = document.elementFromPoint(
        rect.x + rect.width / 2 + offset.dx,
        rect.y + rect.height / 2 + offset.dy,
      );
      return hit === element;
    },
    { dx, dy },
  );

const dragTo = async (page: Page, thumb: Locator, x: number, y: number) => {
  const from = await box(thumb);
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 8 });
  await page.mouse.up();
};

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("the radio takes the theme's size and keeps a 38 by 30 hit area", async ({ page }) => {
  // The first of a column, so no neighbour's hit area overlaps the points probed.
  const radio = page.getByRole("radio", { name: "Free" });
  const checked = page.getByRole("radio", { name: "Invalid checked radio" });
  const dot = checked.locator('[data-slot="radio-group-indicator"]');
  await radio.scrollIntoViewIfNeeded();

  for (const [size, dotSize] of [
    [16, 8],
    [26, 12],
  ] as const) {
    if (size === 26) await pickNeobrutalism(page);
    await radio.scrollIntoViewIfNeeded();
    expect(await box(radio)).toMatchObject({ width: size, height: size });
    expect(await box(dot)).toMatchObject({ width: dotSize, height: dotSize });
    for (const [dx, dy] of [
      [-18, 0],
      [18, 0],
      [0, -14],
      [0, 14],
    ] as const) {
      expect(await hitAt(radio, dx, dy), `${size}px radio at ${dx},${dy}`).toBe(true);
    }
  }
});

test("radios given a row by the caller sit side by side in it", async ({ page }) => {
  const first = await box(page.getByRole("radio", { name: "Unchecked radio" }));
  const second = await box(page.getByRole("radio", { name: "Invalid checked radio" }));
  expect(second.y).toBe(first.y);
  expect(second.x).toBeGreaterThan(first.x + first.width);
});

test("a right to left slider fills from the right and its arrows follow", async ({ page }) => {
  const root = slider(page, "Right to left slider");
  const input = page.getByRole("slider", { name: "Right to left slider" });
  const track = part(root, "track");
  const thumb = part(root, "thumb");
  const indicator = part(root, "indicator");
  await root.scrollIntoViewIfNeeded();

  /** How far along the track, from its left edge, a point lies. */
  const share = async (x: number) => {
    const rail = await box(track);
    return (x - rail.x) / rail.width;
  };
  const centre = async (locator: Locator) => {
    const rect = await box(locator);
    return rect.x + rect.width / 2;
  };

  // A quarter of the range is a quarter in from the right.
  expect(await share(await centre(thumb))).toBeCloseTo(0.75, 1);
  const rail = await box(track);
  const fill = await box(indicator);
  expect(Math.abs(fill.x + fill.width - (rail.x + rail.width))).toBeLessThanOrEqual(3);
  expect(fill.width / rail.width).toBeCloseTo(0.25, 1);

  await input.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(input).toHaveValue("26");
  await page.keyboard.press("ArrowRight");
  await expect(input).toHaveValue("25");
  await page.keyboard.press("ArrowUp");
  await expect(input).toHaveValue("26");
  await page.keyboard.press("End");
  await expect(input).toHaveValue("100");
  expect(await share(await centre(thumb))).toBeCloseTo(0, 1);

  await dragTo(page, thumb, rail.x + rail.width * 0.8, rail.y + rail.height / 2);
  await expect(input).toHaveValue(/^(19|20|21)$/);

  const range = slider(page, "Right to left from");
  const ends = part(range, "thumb");
  expect(await centre(ends.first())).toBeGreaterThan(await centre(ends.last()));
  const between = await box(part(range, "indicator"));
  expect(Math.abs(between.x - (await centre(ends.last())))).toBeLessThanOrEqual(1);
  expect(Math.abs(between.x + between.width - (await centre(ends.first())))).toBeLessThanOrEqual(1);
});

test("the slider draws the reference track and thumb, the fill inside the track", async ({
  page,
}) => {
  await pickNeobrutalism(page);
  const root = slider(page, "Volume");
  const track = part(root, "track");
  const indicator = part(root, "indicator");
  const thumb = part(root, "thumb");

  expect((await box(track)).height).toBe(14);
  expect(await box(thumb)).toMatchObject({ width: 30, height: 30 });
  expect(await css(thumb, "border-top-left-radius")).toBe("4px");
  expect(await css(thumb, "background-color")).toBe("rgb(255, 230, 0)");
  expect(await css(thumb, "box-shadow")).toBe("rgb(14, 14, 16) 3px 3px 0px 0px");

  const outer = await box(track);
  const fill = await box(indicator);
  const border = Number.parseFloat(await css(track, "border-top-width"));
  expect(fill.y).toBeGreaterThanOrEqual(outer.y + border - 0.5);
  expect(fill.y + fill.height).toBeLessThanOrEqual(outer.y + outer.height - border + 0.5);

  const vertical = slider(page, "Level");
  const rail = await box(part(vertical, "track"));
  const column = await box(part(vertical, "indicator"));
  expect(rail.width).toBe(14);
  expect(rail.height).toBeGreaterThan(rail.width);
  expect(column.x).toBeGreaterThanOrEqual(rail.x + border - 0.5);
  expect(column.x + column.width).toBeLessThanOrEqual(rail.x + rail.width - border + 0.5);

  await setTheme(page, "dark");
  await expect.poll(() => css(thumb, "box-shadow")).toBe("none");
});

test("both ends of a range and a vertical slider follow the mouse", async ({ page }) => {
  const range = slider(page, "Lowest value");
  const low = page.getByRole("slider", { name: "Lowest value" });
  const high = page.getByRole("slider", { name: "Highest value" });
  await range.scrollIntoViewIfNeeded();
  const rail = await box(part(range, "track"));
  await dragTo(page, part(range, "thumb").last(), rail.x + rail.width / 2, rail.y);
  await expect(high).toHaveValue(/^(49|50|51)$/);
  await expect(low).toHaveValue("20");
  await expect(part(range, "thumb").last()).toHaveCSS("outline-style", "none");

  const vertical = slider(page, "Level");
  await vertical.scrollIntoViewIfNeeded();
  const column = await box(part(vertical, "track"));
  await dragTo(page, part(vertical, "thumb"), column.x, column.y - 20);
  await expect(page.getByRole("slider", { name: "Level" })).toHaveValue("100");

  const disabled = slider(page, "Disabled slider");
  await disabled.scrollIntoViewIfNeeded();
  const locked = await box(part(disabled, "track"));
  await dragTo(page, part(disabled, "thumb"), locked.x, locked.y);
  await expect(page.getByRole("slider", { name: "Disabled slider" })).toHaveValue("60");
});

test("nothing sticks out of the container at 360px in Neobrutalism", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await pickNeobrutalism(page);
  for (const name of ["Volume", "Highest value"]) {
    const root = slider(page, name);
    const input = page.getByRole("slider", { name, exact: true });
    const thumb = part(root, "thumb").last();
    for (const key of ["End", "Home"]) {
      if (name === "Highest value" && key === "Home") continue;
      await input.focus();
      await page.keyboard.press(key);
      const container = await box(root);
      const rect = await box(thumb);
      // The hard shadow reaches 3px past the thumb.
      expect(rect.x, `${name} ${key}`).toBeGreaterThanOrEqual(container.x);
      expect(rect.x + rect.width + 3, `${name} ${key}`).toBeLessThanOrEqual(
        container.x + container.width + 0.5,
      );
    }
  }
  for (const id of ["radio-group", "slider"]) {
    expect(
      await section(page, id).evaluate((element) => element.scrollWidth <= element.clientWidth),
      id,
    ).toBe(true);
  }
});

test.describe("forced colors", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
  });

  test("radios show the choice, the disabled choice and keyboard focus", async ({ page }) => {
    const free = page.getByRole("radio", { name: "Free" });
    const team = page.getByRole("radio", { name: "Team" });
    const locked = page.getByRole("radio", { name: "Disabled checked radio" });
    const fill = (locator: Locator) => css(locator, "background-color");
    await expect.poll(async () => (await fill(free)) === (await fill(team))).toBe(false);
    expect(await fill(free.locator('[data-slot="radio-group-indicator"]'))).not.toBe(
      await fill(free),
    );
    expect(await css(team, "border-top-style")).toBe("solid");
    expect(await css(team, "border-top-color")).not.toBe(await fill(team));
    expect(await fill(locked)).not.toBe(await fill(free));
    await free.focus();
    await page.keyboard.press("ArrowDown");
    await expect(team).toBeFocused();
    await expect(team).toHaveCSS("outline-style", "solid");
  });

  /** The colour a system colour keyword computes to. */
  const system = (page: Page, keyword: string) =>
    page.evaluate((name) => {
      const probe = document.body.appendChild(document.createElement("span"));
      probe.style.color = name;
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }, keyword);

  test("disabled and invalid keep their system colours", async ({ page }) => {
    const gray = await system(page, "GrayText");
    const highlight = await system(page, "Highlight");
    const radio = (name: string) => page.getByRole("radio", { name, exact: true });

    await expect(radio("Enterprise")).toHaveCSS("border-top-color", gray);
    await expect(radio("Disabled invalid radio")).toHaveCSS("border-top-color", gray);
    await expect(radio("Invalid checked radio")).toHaveCSS("border-top-color", highlight);

    const locked = part(slider(page, "Disabled invalid slider"), "thumb");
    await expect(locked).toHaveCSS("border-top-color", gray);

    const invalid = part(slider(page, "Invalid slider"), "thumb");
    await page.getByRole("slider", { name: "Invalid slider", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(invalid).toHaveCSS("outline-style", "solid");
    await expect(invalid).toHaveCSS("outline-color", highlight);
  });

  test("sliders keep the track, fill, thumb and focus visible", async ({ page }) => {
    const root = slider(page, "Volume");
    const track = part(root, "track");
    const thumb = part(root, "thumb");
    const fill = (locator: Locator) => css(locator, "background-color");
    await expect(track).toHaveCSS("border-top-style", "solid");
    await expect
      .poll(async () => (await fill(part(root, "indicator"))) === (await fill(track)))
      .toBe(false);
    expect(await css(thumb, "border-top-color")).not.toBe(await fill(thumb));
    expect(await fill(part(slider(page, "Disabled slider"), "indicator"))).not.toBe(
      await fill(part(root, "indicator")),
    );
    await page.getByRole("slider", { name: "Volume" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(thumb).toHaveCSS("outline-style", "solid");
  });
});

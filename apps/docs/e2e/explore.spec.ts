import { expect, type Page, test } from "@playwright/test";
import { axeViolations, components, pages, visit, watchErrors } from "./helpers";

const title = (page: Page) => page.getByRole("heading", { level: 1 });
const carousel = (page: Page) => page.getByRole("group", { name: "Components" });
const next = (page: Page) => page.getByRole("button", { name: "Next component" });

/** `visit` cannot wait for a `client:only` island: the heading says it has rendered. */
async function explore(page: Page) {
  await visit(page, "/explore/");
  await expect(title(page)).toHaveText("Card");
}

/** The carousel's scroll position, counted in slides. */
const position = (page: Page) =>
  carousel(page).evaluate(
    (scroller) => scroller.scrollLeft / scroller.firstElementChild!.getBoundingClientRect().width,
  );

/** A tile's own button, not one inside its picture. */
const tile = (page: Page, id: string) =>
  page.locator(`li:has([data-style-scope="${id}"]) > button`);

const themeIds = pages
  .filter((entry) => entry.path.startsWith("/themes/"))
  .map((entry) => entry.path.split("/")[2] as string);

for (const colorScheme of ["light", "dark"] as const) {
  test(`the explorer loads without errors, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    const errors = watchErrors(page);
    await explore(page);
    await expect(page.locator("[data-slide]")).toHaveCount(components.length);
    expect(errors).toEqual([]);
  });

  for (const id of ["default", ...themeIds]) {
    test(`the explorer is axe clean in ${id}, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.addInitScript((style) => localStorage.setItem("niway-style", style), id);
      await explore(page);
      await expect(tile(page, id)).toHaveAttribute("aria-pressed", "true");
      expect(await axeViolations(page)).toEqual([]);
    });
  }
}

test("the explorer fits a phone screen and is axe clean there", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await explore(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  expect(await axeViolations(page)).toEqual([]);
});

for (const viewport of [
  { width: 360, height: 780 },
  { width: 768, height: 1024 },
  { width: 1280, height: 900 },
  { width: 1920, height: 1080 },
]) {
  test(`no neighbour reaches into the spotlight, ${viewport.width}px wide`, async ({ page }) => {
    await page.setViewportSize(viewport);
    // Its fields and shadows are the largest.
    await page.addInitScript(() => localStorage.setItem("niway-style", "neobrutalism"));
    await explore(page);
    const leaks = await carousel(page).evaluate(async (scroller) => {
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      const lit = document.querySelector('[data-slot="spotlight"]')!.getBoundingClientRect();
      // On a phone the band is wider than the stage, which cuts off what is past its edges.
      const stage = scroller.getBoundingClientRect();
      const band = {
        left: Math.max(lit.left, stage.left),
        right: Math.min(lit.right, stage.right),
      };
      const slides = [...scroller.children] as HTMLElement[];
      const width = slides[0]!.getBoundingClientRect().width;
      const found: string[] = [];
      for (const [index, slide] of slides.entries()) {
        scroller.scrollTo({ left: index * width, behavior: "instant" });
        await frame();
        await frame();
        for (const side of [-1, 1]) {
          const neighbour = slides[index + side];
          // What is drawn, not the boxes around it: those may be wider than their content.
          for (const node of neighbour?.querySelectorAll("*") ?? []) {
            if (node.childElementCount > 0) continue;
            const box = node.getBoundingClientRect();
            if (box.width < 2 || box.height < 2) continue;
            const over = side < 0 ? box.right - band.left : band.right - box.left;
            if (over <= 0) continue;
            found.push(
              `${neighbour!.dataset.slide} over ${slide.dataset.slide}: ${over.toFixed()}px`,
            );
            break;
          }
        }
      }
      return found;
    });
    expect(leaks).toEqual([]);
  });
}

test("the select opens its list over its own trigger", async ({ page }) => {
  await explore(page);
  await carousel(page).evaluate((scroller) => {
    const slides = [...scroller.children] as HTMLElement[];
    const index = slides.findIndex((slide) => slide.dataset.slide === "select");
    const { width } = slides[0]!.getBoundingClientRect();
    scroller.scrollTo({ left: index * width, behavior: "instant" });
  });
  const trigger = page.locator('[data-slide="select"] [data-slot="select-trigger"]');
  await trigger.click();
  const list = page.getByRole("listbox");
  // The list lines its text up with the trigger's, so it may start a few pixels before it.
  await expect
    .poll(async () => {
      const [listBox, triggerBox] = [await list.boundingBox(), await trigger.boundingBox()];
      return Math.abs((listBox?.x ?? 0) - triggerBox!.x);
    })
    .toBeLessThan(16);
});

test("every internal link the explorer renders resolves", async ({ page, request }) => {
  await explore(page);
  const found = new Set<string>();
  const collect = async () => {
    const links = await page
      .locator("a[href]")
      .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href") ?? ""));
    for (const href of links) if (!/^[a-z]+:/.test(href)) found.add(href);
  };

  // The docs link follows the component in the middle, and the style link the style.
  await carousel(page).focus();
  for (let press = 0; press < components.length; press++) await page.keyboard.press("ArrowLeft");
  const previous = page.getByRole("button", { name: "Previous component" });
  await expect(previous).toBeDisabled();
  let shown = "";
  for (let slide = 0; slide < components.length; slide++) {
    await expect(title(page)).not.toHaveText(shown);
    shown = await title(page).innerText();
    await collect();
    if (slide < components.length - 1) await next(page).click();
  }
  await expect(next(page)).toBeDisabled();
  for (const id of themeIds) {
    await tile(page, id).click();
    await expect(page.getByRole("link", { name: "About this style" })).toHaveAttribute(
      "href",
      `/themes/${id}/`,
    );
    await collect();
  }
  for (const { name } of components) expect(found).toContain(`/components/${name}/`);

  const broken: string[] = [];
  for (const href of found) {
    const [target = "", anchor] = href.split("#");
    if (target !== "") {
      if ((await request.get(target)).status() !== 200) broken.push(href);
    } else if (anchor && (await page.locator(`[id="${anchor}"]`).count()) === 0) {
      broken.push(href);
    }
  }
  expect(broken).toEqual([]);
});

test("quick presses of Next add up while the carousel glides", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await explore(page);
  // Each press lands after the glide has moved, and before it has arrived.
  const places = await carousel(page).evaluate(async (scroller) => {
    const button = document.querySelector<HTMLButtonElement>('[aria-label="Next component"]')!;
    const width = scroller.firstElementChild!.getBoundingClientRect().width;
    const moved = () =>
      new Promise((resolve) => scroller.addEventListener("scroll", resolve, { once: true }));
    const from = scroller.scrollLeft / width;
    const at: number[] = [];
    for (let press = 0; press < 3; press++) {
      if (press > 0) await moved();
      at.push(scroller.scrollLeft / width - from);
      button.click();
    }
    return at;
  });
  expect(places[1]).toBeLessThan(1);
  expect(places[2]).toBeLessThan(2);
  await expect(title(page)).toHaveText("Table");
});

test("the arrows count from where the user's own scroll is", async ({ page }) => {
  await explore(page);
  // A finger still scrolling: the position has moved and no `scrollend` has come.
  await carousel(page).evaluate(async (scroller) => {
    scroller.addEventListener("scrollend", (event) => event.stopImmediatePropagation(), {
      capture: true,
    });
    const moved = new Promise((resolve) =>
      scroller.addEventListener("scroll", resolve, { once: true }),
    );
    scroller.scrollLeft += 2 * scroller.firstElementChild!.getBoundingClientRect().width;
    await moved;
  });
  await expect(title(page)).toHaveText("Chart");
  await next(page).click();
  await expect(title(page)).toHaveText("Table");
});

test("a second drag right after the first is not cut short", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await explore(page);
  // Timers now run only when told to, so the second drag is inside the first one's wait.
  await page.clock.pauseAt(Date.now() + 60_000);
  const box = (await carousel(page).boundingBox())!;
  const middle = box.x + box.width / 2;
  const drag = async () => {
    await page.mouse.move(middle, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(middle - 200, box.y + 20, { steps: 4 });
  };
  const from = await position(page);
  await drag();
  await page.mouse.up();
  await expect.poll(() => position(page)).toBeCloseTo(from + 1, 2);

  await drag();
  await page.clock.runFor(1000);
  await expect(carousel(page)).toHaveCSS("scroll-snap-type", "none");
  await page.mouse.up();
  await expect.poll(() => position(page)).toBeCloseTo(from + 2, 2);
  await page.clock.runFor(1000);
  await expect(carousel(page)).toHaveCSS("scroll-snap-type", "x mandatory");
});

test("a press released outside the carousel right after a drag leaves nothing behind", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await explore(page);
  await page.clock.pauseAt(Date.now() + 60_000);
  const box = (await carousel(page).boundingBox())!;
  const middle = box.x + box.width / 2;
  const from = await position(page);
  await page.mouse.move(middle, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(middle - 200, box.y + 20, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => position(page)).toBeCloseTo(from + 1, 2);

  // Inside the first drag's wait: press by the bottom edge and let go below it.
  await page.mouse.move(middle, box.y + box.height - 2);
  await page.mouse.down();
  await page.mouse.move(middle, box.y + box.height + 20);
  await page.mouse.up();
  await page.clock.runFor(1000);
  await expect(carousel(page)).toHaveCSS("scroll-snap-type", "x mandatory");
  await expect(carousel(page)).toHaveCSS("cursor", "grab");

  // A button held from outside drags nothing.
  await page.mouse.down();
  await page.mouse.move(middle - 100, box.y + box.height - 20, { steps: 4 });
  await expect(carousel(page)).toHaveCSS("scroll-snap-type", "x mandatory");
  expect(await position(page)).toBeCloseTo(from + 1, 2);
  await page.mouse.up();
});

test("buttons, keys, the wheel, a drag and a click on a neighbour turn the carousel", async ({
  page,
}) => {
  await explore(page);
  await next(page).click();
  await expect(title(page)).toHaveText("Avatar");
  await carousel(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("Chart");

  const box = (await carousel(page).boundingBox())!;
  const middle = box.x + box.width / 2;
  await page.mouse.move(middle, box.y + 20);
  await page.mouse.wheel(0, 100);
  await expect(title(page)).toHaveText("Table");

  await page.mouse.down();
  await page.mouse.move(middle + 480, box.y + 20, { steps: 8 });
  await page.mouse.up();
  await expect(title(page)).toHaveText("Chart");

  // Snapping is back: the drag is over.
  await expect(carousel(page)).toHaveCSS("scroll-snap-type", "x mandatory");
  await page.mouse.click(middle + 480, box.y + box.height - 140);
  await expect(title(page)).toHaveText("Table");
});

test("only the component in the middle can be used, and a jump reaches any other", async ({
  page,
}) => {
  await explore(page);
  await expect(page.locator("[data-slide] > div > div:not([inert])")).toHaveCount(1);
  await page.getByRole("combobox", { name: "Go to a component" }).click();
  await page.getByRole("option", { name: "Dialog", exact: true }).click();
  await expect(title(page)).toHaveText("Dialog");
  await page.getByRole("button", { name: "Edit profile" }).click();
  await expect(page.getByRole("dialog", { name: "Edit profile" })).toBeVisible();
});

test("a tile changes the page's style, and every tile keeps its own", async ({ page }) => {
  await explore(page);
  const token = (selector: string, name: string) =>
    page
      .locator(selector)
      .evaluate((node, key) => getComputedStyle(node).getPropertyValue(key).trim(), name);
  const primary = await token('[data-style-scope="default"]', "--primary");

  // No `@niway/theme`, which could overwrite the colours of a project that has them.
  const command = page.getByText(/ add @niway\//);
  await expect(command).toHaveText(/ add @niway\/card$/);
  await page.getByRole("button", { name: "Clay", exact: true }).click();
  await expect(page.getByRole("button", { name: "Clay", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(command).toHaveText(/ add @niway\/theme-clay @niway\/card$/);
  expect(await token("html", "--primary")).toBe(
    await token('[data-style-scope="clay"]', "--primary"),
  );
  // Neither the values nor the optional tokens of the page's style leak into the others.
  expect(await token('[data-style-scope="default"]', "--primary")).toBe(primary);
  expect(await token('[data-style-scope="default"]', "--button-shadow")).toBe("");
  // Each scope has its own theme's forced-colors edge, and only that theme's.
  expect(await token('[data-style-scope="pixel-art"]', "--forced-colors-border-width")).toBe("2px");
  expect(await token('[data-style-scope="default"]', "--forced-colors-border-width")).toBe("");
});

test("the chosen style is centred in the strip on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  // A tile from the middle of the strip, so there is room to scroll it to the centre.
  const ids = ["default", ...themeIds];
  const id = ids[Math.floor(ids.length / 2)]!;
  await page.addInitScript((style) => localStorage.setItem("niway-style", style), id);
  await explore(page);
  await expect(tile(page, id)).toHaveAttribute("aria-pressed", "true");
  const offCentre = () =>
    tile(page, id).evaluate((button) => {
      const item = button.parentElement!.getBoundingClientRect();
      const list = button.closest("ul")!.getBoundingClientRect();
      return Math.abs(item.left + item.width / 2 - (list.left + list.width / 2));
    });
  await expect.poll(offCentre).toBeLessThan(2);
});

test("the explorer credits the interface it is inspired by", async ({ page }) => {
  await explore(page);
  await expect(
    page.getByText("Interface inspired by UI Icons, by Naymur Rahman (ui-layouts)."),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "UI Icons" })).toHaveAttribute(
    "href",
    "https://icons.ui-layouts.com/",
  );
});

test("copying the install command is announced", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await explore(page);
  // In the page before there is anything to say, or screen readers miss it.
  const status = page.locator('[data-slot="copy-status"]');
  await expect(status).toHaveRole("status");
  await expect(status).toHaveText("");
  await page.getByRole("button", { name: "Copy the install command" }).click();
  await expect(status).toHaveText("Install command copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/ add @niway\/card$/);
  await next(page).click();
  await expect(status).toHaveText("");
});

test("the home page leads to the explorer, which leads back and to the components", async ({
  page,
}) => {
  const leave = page.getByRole("navigation", { name: "Leave the explorer" });
  await visit(page, "/");
  await page.getByRole("link", { name: "Explore every style" }).click();
  await expect(page).toHaveURL(/\/explore\/$/);
  await leave.getByRole("link", { name: "Home" }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await page.goBack();
  await leave.getByRole("link", { name: "Components" }).click();
  await expect(page).toHaveURL(/\/components\/$/);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the explorer says so and leads on", async ({ page }) => {
    await page.goto("/explore/");
    // Playwright's text and role queries skip what is inside `<noscript>`.
    const message = page.locator("main noscript p");
    await expect(message).toBeVisible();
    await expect(message).toContainText("The style explorer needs JavaScript.");
    await expect(message.locator('a[href="/"]')).toHaveText("home page");
    await message.locator('a[href="/components/"]').click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Components");
  });
});

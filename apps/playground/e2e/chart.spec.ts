import { expect, test, type Page } from "@playwright/test";
import { setTheme } from "./helpers";

const section = (page: Page) => page.locator('section[aria-labelledby="chart-heading"]');
const chart = (page: Page) => section(page).locator('[data-slot="chart"]').first();
const bars = (page: Page) => chart(page).locator(".recharts-bar-rectangle path");
const tick = (page: Page) => chart(page).locator(".recharts-cartesian-axis-tick-value").first();
const tooltip = (page: Page) => section(page).locator('[data-slot="chart-tooltip"]:visible');

const computed = (locator: ReturnType<typeof tick>, property: string) =>
  locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name).trim(),
    property,
  );

/** Console warnings include Recharts' complaint about a chart with no size. */
function watchConsole(page: Page) {
  const messages: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") messages.push(message.text());
  });
  page.on("pageerror", (error) => messages.push(error.message));
  return messages;
}

test("draws with the token colours, follows dark mode and logs nothing", async ({ page }) => {
  const messages = watchConsole(page);
  await page.goto("/");
  await chart(page).scrollIntoViewIfNeeded();
  await expect(bars(page)).toHaveCount(12);
  // var() resolves in SVG presentation attributes.
  expect(await computed(bars(page).first(), "fill")).toBe("rgb(37, 99, 235)");
  expect(await computed(bars(page).first(), "stroke-width")).toBe("0px");
  expect(await computed(tick(page), "fill")).toBe("rgb(82, 82, 91)");

  await setTheme(page, "dark");
  await expect.poll(() => computed(bars(page).first(), "fill")).toBe("rgb(96, 165, 250)");
  expect(await computed(tick(page), "fill")).toBe("rgb(161, 161, 170)");
  expect(messages).toEqual([]);
});

test("neobrutalism outlines the marks through tokens", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Neobrutalism" }).click();
  await chart(page).scrollIntoViewIfNeeded();
  await expect(bars(page)).toHaveCount(12);
  await expect.poll(() => computed(bars(page).first(), "fill")).toBe("rgb(255, 230, 0)");
  expect(await computed(bars(page).first(), "stroke")).toBe("rgb(14, 14, 16)");
  expect(await computed(bars(page).first(), "stroke-width")).toBe("2px");
});

test("fills its box at 16:9 and follows a narrower window", async ({ page }) => {
  await page.goto("/");
  const size = async () => {
    const box = await chart(page).boundingBox();
    const svg = await chart(page).locator("svg.recharts-surface").first().boundingBox();
    if (box === null || svg === null) throw new Error("not rendered");
    return { box, svg };
  };
  await expect.poll(async () => Math.round((await size()).svg.width)).toBeGreaterThan(600);
  const wide = await size();
  expect(wide.box.height).toBeCloseTo((wide.box.width * 9) / 16, 0);
  expect(wide.svg.width).toBeCloseTo(wide.box.width, -1);

  await page.setViewportSize({ width: 420, height: 900 });
  await expect.poll(async () => (await size()).svg.width).toBeLessThan(380);
  const narrow = await size();
  expect(narrow.svg.width).toBeCloseTo(narrow.box.width, -1);
});

test("shows config labels in the tooltip and the legend, by pointer and keyboard", async ({
  page,
}) => {
  await page.goto("/");
  await chart(page).scrollIntoViewIfNeeded();
  await expect(chart(page).locator('[data-slot="chart-legend"]')).toHaveText("DesktopMobile");

  await bars(page).nth(1).hover();
  await expect(tooltip(page)).toHaveText("FebDesktop305Mobile200");
  await page.mouse.move(0, 0);
  await expect(tooltip(page)).toBeHidden();

  // Recharts' accessibility layer: the chart takes focus, arrows move along it
  // and a live region, mounted beforehand, gets the text of each point.
  const announced = chart(page).locator('[role="status"][aria-live="assertive"]');
  await expect(announced).toHaveCount(1);
  await chart(page).locator("svg.recharts-surface").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tooltip(page)).toContainText("Desktop");
  const first = await announced.innerText();
  await page.keyboard.press("ArrowRight");
  await expect(announced).toContainText("Desktop");
  await expect.poll(() => announced.innerText()).not.toBe(first);
});

test("the server renders the sized frame and no SVG", async ({ browser }) => {
  // Without JavaScript the page is exactly what the server sent.
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto("http://127.0.0.1:4175/ssr-closed.html");
  const html = (await response?.text()) ?? "";
  expect(html).toContain("--color-desktop:var(--chart-1)");
  expect(html).not.toContain("recharts-surface");
  const box = await chart(page).boundingBox();
  if (box === null) throw new Error("no frame");
  expect(box.width).toBeGreaterThan(300);
  expect(box.height).toBeCloseTo((box.width * 9) / 16, 0);
  await context.close();
});

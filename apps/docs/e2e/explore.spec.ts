import { expect, type Page, test } from "@playwright/test";
import { axeViolations, components, visit, watchErrors } from "./helpers";

const title = (page: Page) => page.getByRole("heading", { level: 1 });
const carousel = (page: Page) => page.getByRole("group", { name: "Components" });

for (const colorScheme of ["light", "dark"] as const) {
  test(`the explorer loads without errors and is axe clean, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    const errors = watchErrors(page);
    await visit(page, "/explore/");
    await expect(title(page)).toHaveText("Card");
    await expect(page.locator("[data-slide]")).toHaveCount(components.length);
    expect(await axeViolations(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("the explorer fits a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await visit(page, "/explore/");
  await expect(title(page)).toHaveText("Card");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("buttons, keys, the wheel, a drag and a click on a neighbour turn the carousel", async ({
  page,
}) => {
  await visit(page, "/explore/");
  await expect(title(page)).toHaveText("Card");
  await page.getByRole("button", { name: "Next component" }).click();
  await expect(title(page)).toHaveText("Avatar");
  await carousel(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("Chart");

  const box = (await carousel(page).boundingBox())!;
  const middle = box.x + box.width / 2;
  await page.mouse.move(middle, box.y + 20);
  await page.mouse.wheel(0, 100);
  await expect(title(page)).toHaveText("Table");

  await page.waitForTimeout(700);
  await page.mouse.down();
  await page.mouse.move(middle + 480, box.y + 20, { steps: 8 });
  await page.mouse.up();
  await expect(title(page)).toHaveText("Chart");

  await page.waitForTimeout(700);
  await page.mouse.click(middle + 480, box.y + box.height - 140);
  await expect(title(page)).toHaveText("Table");
});

test("only the component in the middle can be used, and a jump reaches any other", async ({
  page,
}) => {
  await visit(page, "/explore/");
  await expect(page.locator("[data-slide] > div > div:not([inert])")).toHaveCount(1);
  await page.getByRole("combobox", { name: "Go to a component" }).click();
  await page.getByRole("option", { name: "Dialog", exact: true }).click();
  await expect(title(page)).toHaveText("Dialog");
  await page.getByRole("button", { name: "Edit profile" }).click();
  await expect(page.getByRole("dialog", { name: "Edit profile" })).toBeVisible();
});

test("a tile changes the page's style, and every tile keeps its own", async ({ page }) => {
  await visit(page, "/explore/");
  const token = (selector: string, name: string) =>
    page
      .locator(selector)
      .evaluate((node, key) => getComputedStyle(node).getPropertyValue(key).trim(), name);
  const primary = await token('[data-style-scope="default"]', "--primary");

  await page.getByRole("button", { name: "Clay", exact: true }).click();
  await expect(page.getByRole("button", { name: "Clay", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByText(/@niway\/theme-clay @niway\/card/)).toBeVisible();
  expect(await token("html", "--primary")).toBe(
    await token('[data-style-scope="clay"]', "--primary"),
  );
  // Neither the values nor the optional tokens of the page's style leak into the others.
  expect(await token('[data-style-scope="default"]', "--primary")).toBe(primary);
  expect(await token('[data-style-scope="default"]', "--button-shadow")).toBe("");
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

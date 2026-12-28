import { expect, test } from "@playwright/test";
import { dialogContent } from "./helpers";

const scaleOf = (transform: string) => {
  const match = /matrix\(([^)]+)\)/.exec(transform);
  if (!match?.[1]) return null;
  const [a, , , d] = match[1].split(",").map(Number);
  return a === undefined || d === undefined ? null : { a, d };
};

test("prefers-reduced-motion removes the dialog scale in starting and ending states", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Open dialog" }).click();
  const content = dialogContent(page);
  await expect(content).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);

  const enterScale = await content.evaluate((element) =>
    getComputedStyle(element).getPropertyValue("--dialog-enter-scale").trim(),
  );
  expect(enterScale).toBe("scale(1)");

  for (const attribute of ["data-starting-style", "data-ending-style"]) {
    await content.evaluate((element, name) => element.setAttribute(name, ""), attribute);
    await page.waitForTimeout(260);
    const transform = await content.evaluate((element) => getComputedStyle(element).transform);
    const scale = scaleOf(transform);
    expect(scale, `transform while ${attribute}: ${transform}`).not.toBeNull();
    expect(scale?.a, `x scale while ${attribute}: ${transform}`).toBeCloseTo(1, 2);
    expect(scale?.d, `y scale while ${attribute}: ${transform}`).toBeCloseTo(1, 2);
    await content.evaluate((element, name) => element.removeAttribute(name), attribute);
  }
});

test("normal motion still scales the dialog to 0.97 at the edge", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open dialog" }).click();
  const content = dialogContent(page);
  await expect(content).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);

  await content.evaluate((element) => element.setAttribute("data-ending-style", ""));
  await page.waitForTimeout(260);
  const transform = await content.evaluate((element) => getComputedStyle(element).transform);
  const scale = scaleOf(transform);
  expect(scale, `transform: ${transform}`).not.toBeNull();
  expect(scale?.a, `x scale: ${transform}`).toBeCloseTo(0.97, 2);
});

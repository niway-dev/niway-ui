import { expect, test, type Page } from "@playwright/test";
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
  // Polled, not read after a fixed wait: on a busy machine the transition can
  // start late.
  await expect
    .poll(async () => {
      const transform = await content.evaluate((element) => getComputedStyle(element).transform);
      return scaleOf(transform)?.a;
    })
    .toBeCloseTo(0.97, 2);
});

test("prefers-reduced-motion neutralises the dropdown menu scale on enter and exit", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]:visible');
  await expect(menu).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);

  const enterScale = await menu.evaluate((element) =>
    getComputedStyle(element).getPropertyValue("--menu-enter-scale").trim(),
  );
  expect(enterScale).toBe("scale(1)");

  for (const attribute of ["data-starting-style", "data-ending-style"]) {
    await menu.evaluate((element, name) => element.setAttribute(name, ""), attribute);
    await page.waitForTimeout(260);
    const transform = await menu.evaluate((element) => getComputedStyle(element).transform);
    const scale = scaleOf(transform);
    expect(scale, `transform while ${attribute}: ${transform}`).not.toBeNull();
    expect(scale?.a, `x scale while ${attribute}: ${transform}`).toBeCloseTo(1, 2);
    expect(scale?.d, `y scale while ${attribute}: ${transform}`).toBeCloseTo(1, 2);
    await menu.evaluate((element, name) => element.removeAttribute(name), attribute);
  }
});

test("normal motion scales the dropdown menu to 0.95 at the edge", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator('[data-slot="dropdown-menu-content"]:visible');
  await expect(menu).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);

  await menu.evaluate((element) => element.setAttribute("data-ending-style", ""));
  await page.waitForTimeout(260);
  const transform = await menu.evaluate((element) => getComputedStyle(element).transform);
  const scale = scaleOf(transform);
  expect(scale, `transform: ${transform}`).not.toBeNull();
  expect(scale?.a, `x scale: ${transform}`).toBeCloseTo(0.95, 2);
});

const translateYOf = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform);
      return { a: matrix.a, f: matrix.f };
    });

test("prefers-reduced-motion removes the toast shift on enter and exit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Plain toast" }).click();
  const toast = page.locator('[data-slot="toast"]').first();
  await expect(toast).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);

  const shift = await toast.evaluate((element) =>
    getComputedStyle(element).getPropertyValue("--toast-enter-shift").trim(),
  );
  expect(shift).toBe("0px");

  for (const attribute of ["data-starting-style", "data-ending-style"]) {
    await toast.evaluate((element, name) => element.setAttribute(name, ""), attribute);
    await page.waitForTimeout(260);
    const translation = await translateYOf(page, '[data-slot="toast"]');
    expect(translation.f, `translateY while ${attribute}`).toBeCloseTo(0, 2);
    await toast.evaluate((element, name) => element.removeAttribute(name), attribute);
  }
});

test("normal motion shifts the toast by 8px at the edge", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Plain toast" }).click();
  const toast = page.locator('[data-slot="toast"]').first();
  await expect(toast).toBeVisible();
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);

  const shift = await toast.evaluate((element) =>
    getComputedStyle(element).getPropertyValue("--toast-enter-shift").trim(),
  );
  expect(shift).toBe("8px");
  await toast.evaluate((element) => element.setAttribute("data-ending-style", ""));
  await page.waitForTimeout(260);
  const translation = await translateYOf(page, '[data-slot="toast"]');
  expect(translation.f).toBeCloseTo(8, 1);
});

test("spinner and skeleton stop animating under prefers-reduced-motion", async ({ page }) => {
  await page.goto("/");
  const spinner = page.getByRole("status", { name: "Loading" });
  const skeleton = page.locator('[data-slot="skeleton"]').first();
  const normal = {
    spinner: await spinner.evaluate((element) => getComputedStyle(element).animationName),
    skeleton: await skeleton.evaluate((element) => {
      const pseudo = getComputedStyle(element, "::after");
      return { name: pseudo.animationName, opacity: pseudo.opacity };
    }),
  };
  expect(normal.spinner).not.toBe("none");
  expect(normal.skeleton.name).not.toBe("none");
  expect(Number(normal.skeleton.opacity)).toBeCloseTo(0.06, 2);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(50);
  const reduced = {
    spinner: await spinner.evaluate((element) => getComputedStyle(element).animationName),
    skeleton: await skeleton.evaluate((element) => {
      const pseudo = getComputedStyle(element, "::after");
      return { name: pseudo.animationName, opacity: pseudo.opacity };
    }),
  };
  expect(reduced.spinner).toBe("none");
  expect(reduced.skeleton.name).toBe("none");
  expect(Number(reduced.skeleton.opacity)).toBe(0);
});

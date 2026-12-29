import { expect, type Page, test } from "@playwright/test";
import { axeViolations, demo, pages, quickStartCommands, visit } from "./helpers";

test("every internal link and anchor resolves", async ({ page, request }) => {
  const broken: string[] = [];
  const checked = new Map<string, number>();
  for (const { path } of pages) {
    await page.goto(path);
    const links = await page
      .locator("a[href]")
      .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href") ?? ""));
    for (const href of links) {
      if (/^[a-z]+:/.test(href)) continue;
      const [target = "", anchor] = href.split("#");
      if (target !== "") {
        if (!checked.has(target)) checked.set(target, (await request.get(target)).status());
        if (checked.get(target) !== 200) broken.push(`${path} -> ${href}`);
      } else if (anchor && (await page.locator(`[id="${anchor}"]`).count()) === 0) {
        broken.push(`${path} -> ${href}`);
      }
    }
  }
  expect(broken).toEqual([]);
});

test("the home page lists every component", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  const componentPages = pages.filter((entry) => /^\/components\/.+/.test(entry.path));
  for (const { path, heading } of componentPages) {
    await expect(main.getByRole("link", { name: heading, exact: true })).toHaveAttribute(
      "href",
      path,
    );
  }
});

test("the home quick start installs what the Button example imports", async ({ page }) => {
  await page.goto("/");
  const commands = await page.locator("#quick-start ~ pre.astro-code").nth(1).innerText();
  expect(commands.trimEnd()).toBe(quickStartCommands());
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`a missing page is a 404 page that leads back, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    const response = await page.goto("/components/no-such-component/");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
    expect(await axeViolations(page)).toEqual([]);
    await page.getByRole("main").getByRole("link", { name: "components" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Components");
  });
}

test("no theme button claims to be pressed before the switch hydrates", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("niway-theme", "dark"));
  await page.route("**/_astro/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const group = page.getByRole("group", { name: "Theme" });
  await expect(group.getByRole("button")).toHaveCount(3);
  await expect(group.locator("[aria-pressed]")).toHaveCount(0);
});

test("a theme chosen in another tab, or before Back, is picked up", async ({ context, page }) => {
  const other = await context.newPage();
  await visit(page, "/");
  await visit(other, "/components/button/");
  const pressed = (name: string) =>
    other.getByRole("group", { name: "Theme" }).getByRole("button", { name });

  await page.getByRole("button", { name: "Dark" }).click();
  await expect(other.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(pressed("Dark")).toHaveAttribute("aria-pressed", "true");

  // Chromium under Playwright has no back/forward cache, so send the event it
  // would send to a restored page whose stored choice changed meanwhile.
  await other.evaluate(() => {
    localStorage.setItem("niway-theme", "light");
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect(other.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(pressed("Light")).toHaveAttribute("aria-pressed", "true");
});

test("the theme switch sets light, dark and system, and survives a navigation", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await visit(page, "/");
  const html = page.locator("html");
  const group = page.getByRole("group", { name: "Theme" });
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const light = await background();

  await group.getByRole("button", { name: "Dark" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect.poll(background).not.toBe(light);
  const dark = await background();

  await visit(page, "/components/button/");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(group.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
  expect(await background()).toBe(dark);

  await group.getByRole("button", { name: "System" }).click();
  await expect(html).not.toHaveAttribute("data-theme");
  await expect.poll(background).toBe(light);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(background).toBe(dark);

  await group.getByRole("button", { name: "Light" }).click();
  await expect.poll(background).toBe(light);
});

test("the keyboard reaches the skip link, then the theme switch", async ({ page }) => {
  await visit(page, "/components/button/");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await visit(page, "/components/button/");
  const dark = page.getByRole("button", { name: "Dark" });
  for (let press = 0; press < 10; press++) {
    if (await dark.evaluate((element) => element === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(dark).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("components are styled in the built HTML", async ({ page }) => {
    await page.goto("/components/button/");
    const button = demo(page).getByRole("button", { name: "Default" });
    await expect(button).toHaveCSS("height", "32px");
    await expect(button).toHaveCSS("background-color", "rgb(24, 24, 27)");
    await expect(button).toHaveCSS("border-radius", "6px");
    // The switch needs a script, so it is not offered without one.
    await expect(page.getByRole("group", { name: "Theme" })).toBeHidden();
  });

  test("system dark mode applies", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(9, 9, 11)");
  });
});

const themed = (page: Page, name: string) =>
  page.getByRole("group", { name: "Style", exact: true }).getByRole("button", { name });

test.describe("the neobrutalism theme", () => {
  test("is picked in the header, survives a navigation and is undone", async ({ page }) => {
    await visit(page, "/");
    const borderWidth = () =>
      page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--border-width").trim(),
      );
    await expect.poll(borderWidth).toBe("1px");

    await themed(page, "Neobrutalism").click();
    await expect.poll(borderWidth).toBe("3px");
    await visit(page, "/components/button/");
    await expect.poll(borderWidth).toBe("3px");
    await expect(themed(page, "Neobrutalism")).toHaveAttribute("aria-pressed", "true");
    await expect(demo(page).getByRole("button", { name: "Default" })).toHaveCSS(
      "border-top-width",
      "3px",
    );

    await themed(page, "Default").click();
    await expect.poll(borderWidth).toBe("1px");
  });

  test("has a switch on its page that stays in step with the header's", async ({ page }) => {
    await visit(page, "/themes/neobrutalism/");
    await page
      .getByRole("group", { name: "Try it on this site" })
      .getByRole("button", { name: "Neobrutalism" })
      .click();
    await expect(themed(page, "Neobrutalism")).toHaveAttribute("aria-pressed", "true");
    await expect(demo(page).locator('[data-slot="card"]')).toHaveCSS("border-top-width", "3px");
  });

  for (const colorScheme of ["light", "dark"] as const) {
    for (const path of ["/themes/neobrutalism/", "/components/chart/", "/"]) {
      test(`${path} is axe clean in neobrutalism, ${colorScheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.addInitScript(() => localStorage.setItem("niway-style", "neobrutalism"));
        await visit(page, path);
        expect(await axeViolations(page)).toEqual([]);
      });
    }
  }
});

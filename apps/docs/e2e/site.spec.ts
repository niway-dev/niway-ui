import { expect, type Page, test } from "@playwright/test";
import { axeViolations, components, demo, pages, quickStartCommands, visit } from "./helpers";

// One test per page: a single walk over all of them outgrows the timeout as
// components are added.
for (const { path } of pages) {
  test(`every internal link and anchor resolves on ${path}`, async ({ page, request }) => {
    const broken: string[] = [];
    const checked = new Map<string, number>();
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
    expect(broken).toEqual([]);
  });
}

for (const path of ["/", "/explore/"]) {
  test(`a shared link to ${path} has a preview with a picture`, async ({ page, request }) => {
    await page.goto(path);
    const property = (name: string) =>
      page.locator(`meta[property="og:${name}"]`).getAttribute("content");
    expect(await property("title")).toBe(await page.title());
    expect(await property("url")).toBe(`https://ui.niway.dev${path}`);
    const image = await request.get(new URL((await property("image")) ?? "").pathname);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");
  });
}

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
  for (let press = 0; press < 12; press++) {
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

const select = (page: Page, name = "Style") => page.getByRole("combobox", { name, exact: true });

async function pick(page: Page, theme: string, name?: string) {
  await select(page, name).click();
  // The option's name goes on with the theme's summary.
  await page.getByRole("option", { name: new RegExp(`^${theme} `) }).click();
}

const token = (page: Page, name: string) =>
  page.evaluate(
    (property) => getComputedStyle(document.documentElement).getPropertyValue(property).trim(),
    name,
  );

test("the home mosaic has a card for every component", async ({ page }) => {
  await visit(page, "/");
  await expect(page.locator("[data-gallery] [data-component]")).toHaveCount(components.length);
});

test.describe("themes", () => {
  test("one is picked in the header, survives a navigation and is undone", async ({ page }) => {
    await visit(page, "/");
    await expect.poll(() => token(page, "--border-width")).toBe("1px");

    await pick(page, "Neobrutalism");
    await expect.poll(() => token(page, "--border-width")).toBe("2.5px");
    await visit(page, "/components/button/");
    await expect.poll(() => token(page, "--border-width")).toBe("2.5px");
    await expect(select(page)).toHaveText("Neobrutalism");
    await expect(demo(page).getByRole("button", { name: "Default" })).toHaveCSS(
      "border-top-width",
      "2px",
    );

    await pick(page, "Default");
    await expect.poll(() => token(page, "--border-width")).toBe("1px");
  });

  test("on a phone the header's picker opens a drawer", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await visit(page, "/");
    await select(page).click();
    const drawer = page.getByRole("dialog", { name: "Choose a theme" });
    await expect(drawer.getByRole("option", { name: "Default" })).toBeFocused();
    await drawer.getByRole("option", { name: "Neobrutalism" }).click();
    await expect(drawer).toBeHidden();
    await expect(select(page)).toHaveText("Neobrutalism");
    await expect.poll(() => token(page, "--border-width")).toBe("2.5px");
  });

  test("a drawer left open by a wider screen does not come back", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await visit(page, "/");
    await select(page).click();
    const drawer = page.getByRole("dialog", { name: "Choose a theme" });
    await expect(drawer).toBeVisible();
    await page.setViewportSize({ width: 1000, height: 844 });
    await expect(select(page)).toHaveAttribute("aria-haspopup", "listbox");
    await expect(drawer).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(select(page)).toHaveAttribute("aria-haspopup", "dialog");
    await expect(drawer).toHaveCount(0);
  });

  test("the select on a theme page stays in step with the header's", async ({ page }) => {
    await visit(page, "/themes/clay/");
    await pick(page, "Clay", "Try it on this site");
    await expect(select(page)).toHaveText("Clay");
    await expect(demo(page).getByRole("button", { name: "Save" })).toHaveCSS("height", "40px");
  });

  const themeIds = pages
    .filter((entry) => entry.path.startsWith("/themes/"))
    .map((entry) => entry.path.split("/")[2] as string);

  for (const id of themeIds) {
    for (const colorScheme of ["light", "dark"] as const) {
      test(`the home page is axe clean in ${id}, ${colorScheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.addInitScript((style) => localStorage.setItem("niway-style", style), id);
        await visit(page, "/");
        expect(await axeViolations(page)).toEqual([]);
      });
    }
  }
});

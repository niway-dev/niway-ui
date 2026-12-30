import { expect, test } from "@playwright/test";
import { dialogContent, selectPopup } from "./helpers";

/*
 * Runs against the development client build served from dist-dev on port 4175.
 * React's production build does not report attribute hydration mismatches;
 * the development build does, which is why these pages are not taken from the
 * production dist/ bundle.
 */
const SSR_ORIGIN = "http://127.0.0.1:4175";

const scenarios = [
  { name: "closed", dialog: false, select: false },
  { name: "dialog-open", dialog: true, select: false },
  { name: "select-open", dialog: false, select: true },
  { name: "dialog-select-open", dialog: true, select: true },
] as const;

for (const scenario of scenarios) {
  test(`SSR page "${scenario.name}" hydrates without React warnings`, async ({ page }) => {
    const messages: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" || message.type() === "warning") {
        messages.push(`${message.type()}: ${message.text()}`);
      }
    });
    page.on("pageerror", (error) => messages.push(`pageerror: ${String(error)}`));

    // The file really carries server-rendered markup before hydration, and the
    // bundle is the development React build that reports hydration mismatches.
    const response = await page.request.get(`${SSR_ORIGIN}/ssr-${scenario.name}.html`);
    const html = await response.text();
    expect(html).toContain('data-slot="dialog-trigger"');
    expect(html).toContain('data-slot="button"');
    // Both thumbs of the range slider are server-rendered, each with its own name.
    expect(html).toContain('aria-label="Lowest value"');
    expect(html).toContain('aria-label="Highest value"');
    const scriptPath = /src="(\/assets\/[^"]+\.js)"/.exec(html)?.[1];
    expect(scriptPath).toBeTruthy();
    if (scriptPath) {
      const bundle = await (await page.request.get(`${SSR_ORIGIN}${scriptPath}`)).text();
      // A warning string that exists only in React's development bundle; the
      // production build strips it, so this fails if dist-dev ever holds a
      // production React build.
      expect(bundle).toContain(
        "A tree hydrated but some attributes of the server rendered HTML didn't match the client properties",
      );
    }

    await page.goto(`${SSR_ORIGIN}/ssr-${scenario.name}.html`, { waitUntil: "networkidle" });
    // A modal dialog marks the page outside it inert, so locate the heading by
    // tag rather than by role here.
    await expect(page.locator("h1")).toHaveText("niway-ui playground");
    await page.waitForTimeout(500);

    expect(messages.filter((text) => /hydrat|mismatch/i.test(text))).toEqual([]);
    expect(messages.filter((text) => text.startsWith("pageerror"))).toEqual([]);
    expect(messages.filter((text) => text.startsWith("error:"))).toEqual([]);

    if (scenario.dialog) {
      await expect(dialogContent(page)).toBeVisible();
    } else {
      await expect(dialogContent(page)).toBeHidden();
    }
    if (scenario.select) {
      await expect(selectPopup(page)).toBeVisible();
      await expect(
        page.getByRole("option", { name: scenario.dialog ? "Banana" : "React 19" }),
      ).toBeVisible();
    } else {
      await expect(selectPopup(page)).toBeHidden();
    }

    // The hydrated page is interactive: Escape closes the top overlay.
    if (scenario.select) await page.keyboard.press("Escape");
    if (scenario.dialog) {
      await page.keyboard.press("Escape");
      await expect(dialogContent(page)).toBeHidden();
    }
  });
}

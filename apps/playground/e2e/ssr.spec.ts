import { expect, test } from "@playwright/test";
import { dialogContent, selectPopup } from "./helpers";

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

    // The file really carries server-rendered markup before hydration.
    const response = await page.request.get(`/ssr-${scenario.name}.html`);
    const html = await response.text();
    expect(html).toContain('data-slot="dialog-trigger"');
    expect(html).toContain('data-slot="button"');

    await page.goto(`/ssr-${scenario.name}.html`, { waitUntil: "networkidle" });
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

import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { setTheme } from "./helpers";

// Screenshots are opt-in. From the repository root, after `bun run build`:
// `EVIDENCE_DIR=/tmp/evidence bun run playground:e2e catalog-evidence`
// (a relative directory resolves inside apps/playground).
const evidenceDir = process.env.EVIDENCE_DIR ? path.resolve(process.env.EVIDENCE_DIR) : null;

const file = (name: string) => path.join(evidenceDir ?? ".", `${name}.png`);

const section = (page: Page, id: string) =>
  page.locator(`section[aria-labelledby="${id}-heading"]`);

/** Lets the enter transitions finish before the frame. */
const settle = (page: Page) => page.waitForTimeout(450);

/** Puts the section near the top, so what opens from it has room below. */
const scrollTo = (page: Page, id: string) =>
  section(page, id).evaluate((element) => element.scrollIntoView({ block: "start" }));

test.beforeEach(async ({ page }) => {
  test.skip(evidenceDir === null, "set EVIDENCE_DIR to capture the screenshots");
  mkdirSync(evidenceDir ?? ".", { recursive: true });
  await page.goto("/");
});

/** States that are on the page without opening anything, plus a focus ring. */
const resting: Record<string, (page: Page) => Promise<unknown>> = {
  // Focus arrives from the keyboard, so the ring is drawn.
  switch: async (page) => {
    await page.getByRole("switch", { name: "Push notifications" }).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("switch", { name: "Push notifications" })).toBeFocused();
  },
  alert: async () => {},
  avatar: async () => {},
  accordion: (page) => page.getByRole("button", { name: "Can I return an order?" }).hover(),
  tabs: (page) => page.getByRole("tab", { name: "Billing" }).hover(),
  // With a value chosen, so the clear button shows.
  combobox: async (page) => {
    await page.getByRole("combobox", { name: "Assignee" }).fill("gra");
    await page.getByRole("option", { name: "Grace Hopper" }).click();
    await expect(page.getByRole("option")).toHaveCount(0);
  },
};

/** What opens, the section it opens from, and how much of the page to keep. */
const overlays: Record<string, { id: string; open: (page: Page) => Promise<unknown> }> = {
  popover: {
    id: "popover",
    open: (page) => page.getByRole("button", { name: "Open popover" }).click(),
  },
  tooltip: {
    id: "tooltip",
    open: async (page) => {
      await page.getByRole("button", { name: "Bookmark" }).hover();
      await expect(page.locator('[data-slot="tooltip-content"]')).toBeVisible();
    },
  },
  "combobox-open": {
    id: "combobox",
    open: async (page) => {
      await page.getByRole("combobox", { name: "Assignee" }).click();
      await page.keyboard.press("ArrowDown");
    },
  },
  "combobox-no-match": {
    id: "combobox",
    open: (page) => page.getByRole("combobox", { name: "Assignee" }).fill("zzz"),
  },
  "combobox-chips-open": {
    id: "combobox",
    open: async (page) => {
      await page.getByRole("combobox", { name: "Reviewers" }).click();
      await page.keyboard.press("ArrowDown");
    },
  },
  "combobox-grouped": {
    id: "combobox",
    open: (page) => page.getByRole("combobox", { name: "Tool" }).click(),
  },
  "sheet-right": {
    id: "sheet",
    open: (page) => page.getByRole("button", { name: "Sheet from right" }).click(),
  },
  "sheet-left": {
    id: "sheet",
    open: (page) => page.getByRole("button", { name: "Sheet from left" }).click(),
  },
  "sheet-top": {
    id: "sheet",
    open: (page) => page.getByRole("button", { name: "Sheet from top" }).click(),
  },
  "sheet-bottom": {
    id: "sheet",
    open: (page) => page.getByRole("button", { name: "Sheet from bottom" }).click(),
  },
  "sheet-with-select": {
    id: "sheet",
    open: async (page) => {
      await page.getByRole("button", { name: "Sheet from right" }).click();
      await page.getByRole("combobox", { name: "Status filter" }).click();
      await page.keyboard.press("ArrowDown");
    },
  },
  "alert-dialog": {
    id: "alert-dialog",
    open: (page) => page.getByRole("button", { name: "Open alert dialog" }).click(),
  },
};

for (const theme of ["light", "dark"] as const) {
  for (const [name, prepare] of Object.entries(resting)) {
    test(`${name}, ${theme}`, async ({ page }) => {
      await setTheme(page, theme);
      await scrollTo(page, name);
      await prepare(page);
      await settle(page);
      await section(page, name).screenshot({ path: file(`${name}-${theme}`) });
    });
  }

  for (const [name, { id, open }] of Object.entries(overlays)) {
    test(`${name} open, ${theme}`, async ({ page }) => {
      await setTheme(page, theme);
      await scrollTo(page, id);
      await open(page);
      await settle(page);
      await page.screenshot({ path: file(`${name}-${theme}`) });
    });
  }
}

for (const name of ["popover", "tooltip", "combobox-open", "sheet-right", "alert-dialog"]) {
  test(`theme switched while ${name} is open`, async ({ page }) => {
    const overlay = overlays[name];
    if (overlay === undefined) throw new Error(name);
    await scrollTo(page, overlay.id);
    await overlay.open(page);
    await settle(page);
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await settle(page);
    await page.screenshot({ path: file(`${name}-switched-to-dark-while-open`) });
  });
}

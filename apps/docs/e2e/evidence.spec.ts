import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { demo, visit } from "./helpers";

// Screenshots are opt-in: `EVIDENCE_DIR=<dir> bun run e2e evidence` captures the PR frames.
const evidenceDir = process.env.EVIDENCE_DIR ? path.resolve(process.env.EVIDENCE_DIR) : null;

test.skip(evidenceDir === null, "set EVIDENCE_DIR to capture the PR screenshots");

const snap = async (page: Page, name: string, fullPage = false) => {
  if (evidenceDir === null) return;
  mkdirSync(evidenceDir, { recursive: true });
  // Let the enter transitions finish before the frame.
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(evidenceDir, `${name}.png`), fullPage });
};

const open: Record<string, (page: Page) => Promise<void>> = {
  accordion: async (page) => {
    await demo(page).getByRole("button", { name: "Do I need Tailwind?" }).click();
  },
  alert: async (page) => {
    await demo(page).getByRole("button", { name: "Retry" }).click();
  },
  "alert-dialog": async (page) => {
    await demo(page).getByRole("button", { name: "Delete project" }).click();
  },
  avatar: async () => {},
  chart: async (page) => {
    await demo(page).locator(".recharts-bar-rectangle path").nth(2).hover();
  },
  combobox: async (page) => {
    await demo(page).getByRole("combobox", { name: "Country" }).click();
    await page.keyboard.press("ArrowDown");
  },
  popover: async (page) => {
    await demo(page).getByRole("button", { name: "Rename view" }).click();
  },
  sheet: async (page) => {
    await demo(page).getByRole("button", { name: "Filters from right" }).click();
  },
  switch: async () => {},
  tabs: async () => {},
  tooltip: async (page) => {
    await demo(page).getByRole("button", { name: "Bold" }).hover();
    await expect(page.locator('[data-slot="tooltip-content"]')).toBeVisible();
  },
  dialog: async (page) => {
    await demo(page).getByRole("button", { name: "Edit profile" }).click();
  },
  select: async (page) => {
    await demo(page).getByRole("combobox", { name: "Stack" }).click();
    await expect(page.getByRole("listbox")).toBeVisible();
  },
  "dropdown-menu": async (page) => {
    await demo(page).getByRole("button", { name: "Project actions" }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press("ArrowDown");
  },
  toast: async (page) => {
    await demo(page).getByRole("button", { name: "Success" }).click();
    await demo(page).getByRole("button", { name: "Error with action" }).click();
  },
  field: async (page) => {
    await demo(page).getByRole("button", { name: "Create" }).click();
  },
};

for (const colorScheme of ["light", "dark"] as const) {
  test(`home, guide and component pages, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await visit(page, "/");
    await snap(page, `home-${colorScheme}`, true);
    await visit(page, "/docs/theming/");
    await snap(page, `guide-theming-${colorScheme}`, true);
    await visit(page, "/components/button/");
    await snap(page, `component-button-${colorScheme}`, true);
    for (const name of ["checkbox", "table", "card"]) {
      await visit(page, `/components/${name}/`);
      await snap(page, `component-${name}-${colorScheme}`);
    }
    for (const [name, interact] of Object.entries(open)) {
      await visit(page, `/components/${name}/`);
      await interact(page);
      await snap(page, `component-${name}-open-${colorScheme}`);
    }
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`neobrutalism theme pages, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await visit(page, "/themes/neobrutalism/");
    await page.getByRole("combobox", { name: "Try it on this site" }).click();
    await page.getByRole("option", { name: "Neobrutalism" }).click();
    await snap(page, `theme-page-neobrutalism-${colorScheme}`, true);
    await visit(page, "/");
    await snap(page, `home-neobrutalism-${colorScheme}`);
    await visit(page, "/components/chart/");
    await expect(demo(page).locator(".recharts-bar-rectangle path")).toHaveCount(12);
    await snap(page, `component-chart-neobrutalism-${colorScheme}`);
  });
}

test("installation and state styling guides", async ({ page }) => {
  await visit(page, "/docs/installation/");
  await snap(page, "guide-installation-light", true);
  await visit(page, "/docs/state-styling/");
  await snap(page, "guide-state-styling-light");
});

test("indexes and the 404 page", async ({ page }) => {
  await visit(page, "/components/");
  await snap(page, "index-components-light", true);
  await visit(page, "/docs/");
  await snap(page, "index-guides-light");
  await page.goto("/no-such-page/");
  await snap(page, "404-light");
  await page.emulateMedia({ colorScheme: "dark" });
  await snap(page, "404-dark");
});

test("phone width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, "/");
  await snap(page, "phone-home-light");
  await page.locator("summary", { hasText: "Menu" }).click();
  await snap(page, "phone-menu-light");
  await visit(page, "/components/button/");
  await snap(page, "phone-component-button-light", true);
  await page.emulateMedia({ colorScheme: "dark" });
  await visit(page, "/components/dialog/");
  await demo(page).getByRole("button", { name: "Edit profile" }).click();
  await snap(page, "phone-component-dialog-open-dark");
});

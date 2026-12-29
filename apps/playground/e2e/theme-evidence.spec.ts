import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { dialogContent, setTheme } from "./helpers";

// Screenshots are opt-in. From the repository root, after `bun run build`:
// `EVIDENCE_DIR=/tmp/evidence bun run playground:e2e theme-evidence`
const evidenceDir = process.env.EVIDENCE_DIR ? path.resolve(process.env.EVIDENCE_DIR) : null;
const file = (name: string) => path.join(evidenceDir ?? ".", `${name}.png`);

const themes = [
  { brand: "default", style: "Default theme" },
  { brand: "neobrutalism", style: "Neobrutalism" },
] as const;
const modes = ["light", "dark"] as const;
const parts = ["button", "card", "badge", "dialog", "chart"] as const;

const section = (page: Page, id: string) =>
  page.locator(`section[aria-labelledby="${id}-heading"]`);
const settle = (page: Page) => page.waitForTimeout(500);

const frames: Record<(typeof parts)[number], (page: Page, name: string) => Promise<void>> = {
  button: async (page, name) => {
    await section(page, "buttons").screenshot({ path: file(name) });
  },
  card: async (page, name) => {
    await page
      .locator('[data-slot="card"]')
      .first()
      // Room for the offset shadow.
      .evaluate((element) => element.scrollIntoView({ block: "center" }));
    const box = await page.locator('[data-slot="card"]').first().boundingBox();
    if (box === null) throw new Error("no card");
    await page.screenshot({
      clip: {
        height: box.height + 32,
        width: box.width + 32,
        x: box.x - 12,
        y: box.y - 12,
      },
      path: file(name),
    });
  },
  badge: async (page, name) => {
    const row = section(page, "display").locator(':scope > div:has([data-slot="badge"])').first();
    await row.screenshot({ path: file(name) });
  },
  dialog: async (page, name) => {
    await page.getByRole("button", { name: "Open dialog" }).click();
    await expect(dialogContent(page)).toBeVisible();
    await settle(page);
    await page.screenshot({ path: file(name) });
    await page.keyboard.press("Escape");
    await expect(dialogContent(page)).toBeHidden();
  },
  chart: async (page, name) => {
    const chart = section(page, "chart");
    await chart.scrollIntoViewIfNeeded();
    await chart.locator(".recharts-bar-rectangle").nth(2).hover();
    await settle(page);
    await chart.screenshot({ path: file(name) });
    await page.mouse.move(0, 0);
  },
};

test.describe.configure({ mode: "serial" });

test.beforeEach(() => {
  test.skip(evidenceDir === null, "set EVIDENCE_DIR to capture the screenshots");
  mkdirSync(evidenceDir ?? ".", { recursive: true });
});

for (const { brand, style } of themes) {
  for (const mode of modes) {
    test(`${brand} ${mode}`, async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: style, exact: true }).click();
      await setTheme(page, mode);
      for (const part of parts) {
        await settle(page);
        await frames[part](page, `${part}-${brand}-${mode}`);
      }
    });
  }
}

test("hovered and pressed buttons", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Neobrutalism", exact: true }).click();
  const buttons = section(page, "buttons");
  await buttons.getByRole("button", { name: "Default", exact: true }).hover();
  await settle(page);
  await buttons.screenshot({ path: file("button-neobrutalism-light-hover") });
  await page.mouse.down();
  await settle(page);
  await buttons.screenshot({ path: file("button-neobrutalism-light-pressed") });
  await page.mouse.up();
});

test("comparison sheet", async ({ page }) => {
  const image = (name: string) =>
    `<img src="data:image/png;base64,${readFileSync(file(name)).toString("base64")}">`;
  const rows = parts.flatMap((part) =>
    modes.map(
      (mode) =>
        `<tr><th>${part}<br>${mode}</th>${themes
          .map(({ brand }) => `<td>${image(`${part}-${brand}-${mode}`)}</td>`)
          .join("")}</tr>`,
    ),
  );
  await page.setViewportSize({ width: 1500, height: 900 });
  await page.setContent(`<style>
      body { font: 14px system-ui, sans-serif; margin: 16px; background: #d4d4d8; }
      table { border-collapse: separate; border-spacing: 12px; }
      th { text-align: left; vertical-align: top; }
      td { vertical-align: top; }
      img { display: block; max-width: 660px; }
    </style>
    <table>
      <tr><th></th><th>Default</th><th>Neobrutalism</th></tr>
      ${rows.join("")}
    </table>`);
  await page.screenshot({ fullPage: true, path: file("comparison") });
});

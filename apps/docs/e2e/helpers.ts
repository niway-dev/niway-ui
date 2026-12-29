import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import {
  installCommands,
  installPlan,
  quickStartPlan,
  type RegistryItem,
} from "../src/site/install";

const readJson = <T>(path: string) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;

const manifest = readJson<{ items: RegistryItem[] }>("../../../registry.json");
const { catalog } = readJson<{ workspaces: { catalog: Record<string, string> } }>(
  "../../../package.json",
).workspaces;
const cli = `bunx shadcn@${catalog["shadcn"]}`;

export const components = manifest.items.filter((item) => item.type === "registry:ui");

export const guides = [
  { id: "installation", title: "Installation" },
  { id: "theming", title: "Theming" },
  { id: "updating", title: "Updating" },
  { id: "state-styling", title: "State styling" },
];

export const pages = [
  { path: "/", heading: "niway-ui" },
  { path: "/components/", heading: "Components" },
  { path: "/docs/", heading: "Guides" },
  ...guides.map((guide) => ({ path: `/docs/${guide.id}/`, heading: guide.title })),
  ...components.map((item) => ({ path: `/components/${item.name}/`, heading: item.title })),
  ...manifest.items
    .filter((item) => item.name.startsWith("theme-"))
    .map((item) => ({ path: `/themes/${item.name.slice(6)}/`, heading: item.title as string })),
];

export const demoSource = (name: string) =>
  readFileSync(new URL(`../src/demos/${name}.tsx`, import.meta.url), "utf8");

export const pageCommands = (name: string) =>
  installCommands(
    cli,
    installPlan({ items: manifest.items, catalog, name, source: demoSource(name) }),
  );

export const quickStartCommands = () =>
  installCommands(
    cli,
    quickStartPlan({ items: manifest.items, catalog, source: demoSource("button") }),
  );

/** Collects console errors, uncaught exceptions and failed or 4xx/5xx requests. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("requestfailed", (request) => errors.push(`failed: ${request.url()}`));
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`);
  });
  return errors;
}

/** Waits until every React island on the page has hydrated. */
export const hydrated = (page: Page) => expect(page.locator("astro-island[ssr]")).toHaveCount(0);

export async function visit(page: Page, path: string) {
  await page.goto(path);
  await hydrated(page);
}

export const demo = (page: Page) => page.locator("[data-demo]");

export async function axeViolations(page: Page, disabledRules: string[] = []) {
  // Contrast is read on the settled frame: wait for enter transitions to end.
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished),
    ),
  );
  const results = await new AxeBuilder({ page }).disableRules(disabledRules).analyze();
  return results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    nodes: violation.nodes.map((node) => node.target.join(" ")),
  }));
}

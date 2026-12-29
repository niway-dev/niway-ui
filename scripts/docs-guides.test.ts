/*
 * The guides are cut from the README and ADR 0001. Notes meant for the
 * repository (build steps, test coverage) must not reach the site.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { guideSources } from "../apps/docs/src/site/guide-sources";
import { section } from "../apps/docs/src/site/markdown-section";

const root = fileURLToPath(new URL("..", import.meta.url));
const repository = "https://example.test/repo";

describe("guides", () => {
  it.each(guideSources.map((guide) => [guide.id, guide] as const))(
    "%s is found and carries no repository-only note",
    (_id, guide) => {
      const markdown = guide.parts
        .map((part) => section(readFileSync(resolve(root, part.file), "utf8"), part, repository))
        .join("\n\n");
      expect(markdown.length).toBeGreaterThan(200);
      expect(markdown).not.toMatch(/\bstep-0\d|Playwright|\bspike\b|site:omit/i);
    },
  );
});

describe("section", () => {
  const document = [
    "## Title",
    "",
    "See [the ADR](adr/one.md) and [below](#more).",
    "",
    "```sh",
    "# not a heading [kept](as/is.md)",
    "```",
    "",
    "Kept.<!-- site:omit --> Hidden.<!-- /site:omit -->",
    "",
    "### Sub",
    "",
    "## Next",
  ].join("\n");
  const cut = (markdown: string) =>
    section(markdown, { file: "docs/a.md", heading: "Title" }, repository);

  it("stops at the next heading, rewrites links and drops omitted text", () => {
    expect(cut(document)).toBe(
      [
        `See [the ADR](${repository}/blob/main/docs/adr/one.md) and [below](#more).`,
        "",
        "```sh",
        "# not a heading [kept](as/is.md)",
        "```",
        "",
        "Kept.",
        "",
        "## Sub",
      ].join("\n"),
    );
  });

  it("rejects an omit marker without its pair", () => {
    expect(() => cut("## Title\n\n<!-- site:omit -->\n\nText")).toThrow("unbalanced");
  });
});

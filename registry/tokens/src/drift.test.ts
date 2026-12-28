import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { generateCss, generateStylex } from "./generate";

const readOut = (file: string) =>
  readFileSync(fileURLToPath(new URL(`../out/${file}`, import.meta.url)), "utf8");

describe("committed token outputs are in sync with the TS sources", () => {
  it("registry/tokens/out/tokens.css matches generateCss()", () => {
    expect(
      readOut("tokens.css"),
      "Out of sync — run `bun run tokens:generate` and commit registry/tokens/out/",
    ).toBe(generateCss());
  });

  it("registry/tokens/out/tokens.stylex.ts matches generateStylex()", () => {
    expect(
      readOut("tokens.stylex.ts"),
      "Out of sync — run `bun run tokens:generate` and commit registry/tokens/out/",
    ).toBe(generateStylex());
  });
});

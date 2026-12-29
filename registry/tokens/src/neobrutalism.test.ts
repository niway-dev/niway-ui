import { describe, expect, it } from "vitest";
import { generateCss, generateThemeCss } from "./generate";
import { optionalFallbacks } from "./optional";
import { neobrutalism } from "./themes/neobrutalism";
import { OPTIONAL_TOKEN_NAMES, type OptionalTokenName } from "./types";

const css = generateThemeCss("neobrutalism", neobrutalism);
const [lightBlock = "", darkBlock = "", systemBlock = ""] = css
  .slice(css.indexOf(":root,"))
  .split(/\n(?=\.dark,|@media)/);

const properties = (block: string) =>
  [...block.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((match) => match[1] as string);

const selectors = (stylesheet: string) =>
  stylesheet.match(/^\s*(:root|\.light|\.dark|\[data-theme|@media).*$/gm);

describe("neobrutalism theme", () => {
  it("only declares custom properties, on the selectors tokens.css uses", () => {
    const rules = css.slice(css.indexOf(":root,"));
    const lines = rules.split("\n").filter((line) => line.trim() !== "");
    for (const line of lines) {
      // A selector, a brace, a declaration or a wrapped value.
      expect(line).toMatch(/[,{}]$|^\s*(--[a-z0-9-]+:|[^;{}]+;$)/);
    }
    expect(selectors(css)).toEqual(selectors(generateCss()));
  });

  it("declares nothing that tokens.css and the optional list do not name", () => {
    const known = new Set([
      ...properties(generateCss()),
      ...OPTIONAL_TOKEN_NAMES.map(
        (name) => `--${name.replace(/([a-z])([A-Z0-9])/g, "$1-$2").toLowerCase()}`,
      ),
    ]);
    expect(properties(css).filter((property) => !known.has(property))).toEqual([]);
  });

  // The light block sits on :root, so a value dark does not repeat would show through.
  it("repeats in dark every colour and shadow that light sets", () => {
    const dark = new Set(properties(darkBlock));
    const structural = /^--(radius|border-width|font|overlay-blur|chart-stroke)/;
    const missing = properties(lightBlock).filter(
      (property) => !dark.has(property) && !structural.test(property),
    );
    expect(missing).toEqual([]);
    expect(properties(systemBlock)).toEqual(properties(darkBlock));
  });

  it("flattens the radii and thickens the borders", () => {
    expect(lightBlock).toContain("--border-width: 3px;");
    expect(lightBlock).toContain("--radius-badge: 4px;");
    expect(lightBlock).toContain("--shadow-card: 5px 5px 0 #0e0e10;");
    expect(darkBlock).toContain("--shadow-card: none;");
    expect(darkBlock).toContain("--primary-button-shadow: 5px 5px 0 #feee03;");
  });
});

describe("optional tokens", () => {
  it("are not declared by tokens.css, so their fallbacks give the default look", () => {
    const declared = properties(generateCss());
    for (const name of OPTIONAL_TOKEN_NAMES) {
      const property = `--${name.replace(/([a-z])([A-Z0-9])/g, "$1-$2").toLowerCase()}`;
      expect(declared, name).not.toContain(property);
    }
  });

  it("fall back to what the components drew before the token existed", () => {
    const expected: Partial<Record<OptionalTokenName, string>> = {
      primaryBorder: "transparent",
      primaryText: "var(--primary)",
      switchTrack: "var(--input)",
      shadowCard: "var(--shadow-sm)",
      buttonShadow: "none",
      radiusFull: "9999px",
      fontWeightButton: "500",
      fontWeightTitle: "600",
      overlayBlur: "4px",
      chartStrokeWidth: "0px",
    };
    for (const [name, value] of Object.entries(expected)) {
      expect(optionalFallbacks[name as OptionalTokenName], name).toBe(value);
    }
  });
});

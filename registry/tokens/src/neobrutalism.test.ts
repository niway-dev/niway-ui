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

/** Every declaration of a stylesheet: what its innermost blocks hold. */
const declarations = (stylesheet: string) =>
  [...stylesheet.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\{([^{}]*)\}/g)]
    .flatMap(([, body = ""]) => body.split(";"))
    .map((declaration) => declaration.trim())
    .filter((declaration) => declaration !== "");

const realDeclarations = (stylesheet: string) =>
  declarations(stylesheet).filter((declaration) => !declaration.startsWith("--"));

describe("neobrutalism theme", () => {
  it("only declares custom properties, on the selectors tokens.css uses", () => {
    expect(declarations(css).length).toBeGreaterThan(50);
    expect(realDeclarations(css)).toEqual([]);
    expect(realDeclarations(":root {\n  --a: 1;\n  color: red;\n}")).toEqual(["color: red"]);
    expect(css).not.toContain("@import");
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
    expect(lightBlock).toContain("--border-width: 2.5px;");
    expect(lightBlock).toContain("--radius-badge: 3px;");
    expect(lightBlock).toContain("--shadow-card: 5px 5px 0 #0e0e10;");
    expect(darkBlock).toContain("--shadow-card: none;");
    expect(darkBlock).toContain("--primary-button-shadow: 5px 5px 0 #ffe600;");
    expect(lightBlock).toContain("--choice-size: 26px;");
    expect(lightBlock).toContain("--choice-dot-size: 12px;");
    expect(lightBlock).toContain("--choice-icon-stroke: 3.6;");
    expect(lightBlock).toContain("--slider-track-height: 14px;");
    expect(lightBlock).toContain("--slider-track-border-width: 2.5px;");
    expect(lightBlock).toContain("--slider-track: #f3f1ea;");
    expect(lightBlock).toContain("--slider-fill: transparent;");
    expect(lightBlock).toContain("--slider-thumb-size: 30px;");
    expect(lightBlock).toContain("--slider-thumb-radius: 4px;");
    expect(lightBlock).toContain("--slider-thumb-background: #ffe600;");
    expect(lightBlock).toContain("--slider-thumb-border: #0e0e10;");
    expect(lightBlock).toContain("--slider-thumb-shadow: 3px 3px 0 #0e0e10;");
    expect(darkBlock).toContain("--slider-track: #141416;");
    expect(darkBlock).toContain("--slider-thumb-border: #060607;");
    expect(darkBlock).toContain("--slider-thumb-shadow: none;");
    expect(lightBlock).toContain("--tooltip-arrow-size: 8px;");
    expect(lightBlock).toContain("--tooltip-line-height: 1.4;");
    expect(lightBlock).toContain("--skeleton-background: #ecebe6;");
    expect(darkBlock).toContain("--skeleton-background: #202024;");
    expect(lightBlock).toContain("--kbd-background: #f3f1ea;");
    expect(lightBlock).toContain("--kbd-border-width: 2px;");
    expect(lightBlock).toContain("--kbd-radius: 3px;");
    expect(lightBlock).toContain("--kbd-shadow: 2px 2px 0 #0e0e10;");
    expect(darkBlock).toContain("--kbd-background: #202024;");
    expect(darkBlock).toContain("--kbd-shadow: none;");
    expect(lightBlock).toContain("--field-addon-background: #f3f1ea;");
    expect(lightBlock).toContain("--field-addon-font: var(--font-mono);");
    expect(lightBlock).toContain("--field-addon-font-weight: 700;");
    expect(lightBlock).toContain("--field-addon-divider-width: 2.5px;");
    expect(darkBlock).toContain("--field-addon-background: #202024;");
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
      switchTrackChecked: "var(--primary)",
      switchThumbChecked: "var(--primary-foreground)",
      shadowCard: "var(--shadow-sm)",
      forcedColorsBorderWidth: "0px",
      buttonBorderStyle: "solid",
      buttonShadow: "none",
      radiusFull: "9999px",
      fontWeightButton: "500",
      fontWeightTitle: "600",
      overlayBlur: "4px",
      chartStrokeWidth: "0px",
      choiceSize: "calc(14px + 2 * var(--border-width))",
      choiceDotSize: "8px",
      choiceIconSize: "12px",
      choiceIconStroke: "2",
      sliderTrackHeight: "6px",
      sliderTrackBorderWidth: "0px",
      sliderTrack: "var(--muted)",
      sliderFill: "var(--primary)",
      sliderThumbSize: "16px",
      sliderThumbRadius: "var(--radius-full, 9999px)",
      sliderThumbBackground: "var(--background)",
      sliderThumbBorder: "var(--primary)",
      sliderThumbShadow: "var(--shadow-sm)",
      tooltipArrowSize: "0px",
      tooltipFontSize: "12px",
      tooltipLineHeight: "16px",
      tooltipPaddingBlock: "var(--space-1)",
      tooltipPaddingInline: "var(--space-2)",
      tooltipRadius: "var(--radius-md)",
      skeletonBackground: "var(--muted)",
      skeletonRadius: "var(--radius-md)",
      kbdBackground: "var(--muted)",
      kbdBorderWidth: "1px",
      kbdRadius: "var(--radius-sm)",
      kbdShadow: "none",
      fieldAddonBackground: "transparent",
      fieldAddonFont: "var(--font-sans)",
      fieldAddonFontWeight: "500",
      fieldAddonDividerWidth: "0px",
    };
    for (const [name, value] of Object.entries(expected)) {
      expect(optionalFallbacks[name as OptionalTokenName], name).toBe(value);
    }
  });
});

import { describe, expect, it } from "vitest";
import { cssVarName, generateCss, generateStylex, kebabName, resolveTheme } from "./generate";
import { dark } from "./themes/dark";
import { light } from "./themes/light";
import { COLOR_TOKEN_NAMES, THEME_TOKEN_NAMES, TOKEN_NAMES } from "./types";

const EXPECTED_NAMES = TOKEN_NAMES.map((name) => cssVarName(name));
const DARK_THEME_NAMES = THEME_TOKEN_NAMES.map((name) => cssVarName(name));

/** Every `--custom-property` declared inside a stylesheet fragment, in order. */
const declaredNames = (fragment: string) =>
  [...fragment.matchAll(/^\s+(--[a-z0-9-]+):/gm)].map((match) => match[1]);

describe("token name mapping", () => {
  it("maps camelCase to the kebab-case custom property", () => {
    expect(kebabName("cardForeground")).toBe("card-foreground");
    expect(kebabName("radiusMd")).toBe("radius-md");
    expect(kebabName("space4")).toBe("space-4");
    expect(kebabName("chart1")).toBe("chart-1");
    expect(kebabName("background")).toBe("background");
    expect(cssVarName("easeEmphasized")).toBe("--ease-emphasized");
  });
});

describe("generateCss", () => {
  const css = generateCss();

  const lightStart = css.indexOf(':root,\n.light,\n[data-theme="light"] {');
  const lightBlock = css.slice(lightStart, css.indexOf("\n}", lightStart));
  const darkStart = css.indexOf('.dark,\n[data-theme="dark"] {');
  const darkBlock = css.slice(darkStart, css.indexOf("\n}", darkStart));
  const mediaStart = css.indexOf("@media (prefers-color-scheme: dark) {");
  const mediaBlock = css.slice(mediaStart);

  it("opens with the consumer-facing theme header, not a do-not-edit banner", () => {
    expect(css.startsWith("/*\n * @niway/theme")).toBe(true);
    expect(css).toContain("This file is yours");
    expect(css).toContain("Dark values live in TWO blocks");
    expect(css.slice(0, css.indexOf(":root"))).not.toContain("do not edit");
  });

  it("emits light on :root, .light and [data-theme=light] with color-scheme light", () => {
    expect(lightStart).toBeGreaterThan(-1);
    expect(lightBlock).toContain("  color-scheme: light;");
    expect(lightBlock).toContain("  --background: #ffffff;");
    expect(lightBlock).toContain("  --space-4: 16px;");
    expect(lightBlock).toContain("  --overlay: rgba(9, 9, 11, 0.45);");
    expect(lightBlock).toContain("  --shadow-lg: 0 16px 40px -12px rgba(9, 9, 11, 0.22);");
  });

  it("emits dark under both .dark and [data-theme=dark] with color-scheme dark", () => {
    expect(darkStart).toBeGreaterThan(-1);
    expect(darkBlock).toContain("  color-scheme: dark;");
    expect(darkBlock).toContain("  --background: #09090b;");
    expect(darkBlock).toContain("  --overlay: rgba(0, 0, 0, 0.65);");
    expect(darkBlock).toContain("  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.4);");
  });

  it("emits the system preference only for :root without a light switch", () => {
    expect(mediaStart).toBeGreaterThan(-1);
    expect(mediaBlock).toContain('  :root:not(.light):not([data-theme="light"]) {');
    expect(mediaBlock).toContain("    color-scheme: dark;");
    expect(mediaBlock).toContain("    --background: #09090b;");
  });

  it("declares every token in the light block, in canonical order", () => {
    expect(declaredNames(lightBlock)).toEqual(EXPECTED_NAMES);
  });

  it("declares only theme tokens in the dark blocks, in canonical order", () => {
    expect(declaredNames(darkBlock)).toEqual(DARK_THEME_NAMES);
    expect(declaredNames(mediaBlock)).toEqual(DARK_THEME_NAMES);
  });

  it("leaves structural base defaults out of dark blocks so :root overrides survive dark mode", () => {
    expect(lightBlock).toContain("  --radius-md: 6px;");
    expect(darkBlock).not.toContain("--radius-md");
    expect(mediaBlock).not.toContain("--radius-md");
    expect(darkBlock).not.toContain("--space-4");
    expect(mediaBlock).not.toContain("--space-4");
  });

  it("emits a structural override only into the blocks of the theme that declares it", () => {
    const overridden = generateCss({ light, dark: { ...dark, borderWidth: "2px" } });
    const darkStartAt = overridden.indexOf('.dark,\n[data-theme="dark"] {');
    const overriddenDark = overridden.slice(darkStartAt, overridden.indexOf("\n}", darkStartAt));
    const overriddenMedia = overridden.slice(
      overridden.indexOf("@media (prefers-color-scheme: dark) {"),
    );
    const expectedDarkNames = [...DARK_THEME_NAMES, cssVarName("borderWidth")];
    expect(lightBlock).toContain("  --border-width: 1px;");
    expect(overriddenDark).toContain("  --border-width: 2px;");
    expect(overriddenMedia).toContain("    --border-width: 2px;");
    expect(declaredNames(overriddenDark)).toEqual(expectedDarkNames);
    expect(declaredNames(overriddenMedia)).toEqual(expectedDarkNames);
    expect(overriddenDark).not.toContain("--radius-md");
    expect(overriddenMedia).not.toContain("--radius-md");
    expect(resolveTheme({ ...dark, borderWidth: "3px" }).borderWidth).toBe("3px");
  });

  it("ends with a trailing newline (POSIX file)", () => {
    expect(css.endsWith("}\n")).toBe(true);
  });
});

describe("generateStylex", () => {
  const source = generateStylex();

  it("starts with the GENERATED header comment and imports stylex", () => {
    expect(source.startsWith("/*\n * GENERATED by @niway/tokens")).toBe(true);
    expect(source).toContain('import * as stylex from "@stylexjs/stylex";');
  });

  it("defines every colour as a var() constant", () => {
    for (const name of COLOR_TOKEN_NAMES) {
      expect(source).toContain(`  ${name}: "var(${cssVarName(name)})",`);
    }
  });

  it("defines radius, shadows, layout, typography and motion constants", () => {
    expect(source).toContain('  md: "var(--radius-md)",');
    expect(source).toContain('  lg: "var(--shadow-lg)",');
    expect(source).toContain('  borderWidth: "var(--border-width)",');
    expect(source).toContain('  space8: "var(--space-8)",');
    expect(source).toContain("  fontSans:");
    expect(source).toContain('  easeEmphasized: "var(--ease-emphasized)",');
  });

  it("ends with a trailing newline", () => {
    expect(source.endsWith("});\n")).toBe(true);
  });
});

describe("resolveTheme", () => {
  it("keeps the light theme values and the structural defaults", () => {
    expect(resolveTheme(light).borderWidth).toBe("1px");
    expect(resolveTheme(light).foreground).toBe("#09090b");
    expect(resolveTheme(dark).foreground).toBe("#fafafa");
  });
});

import { describe, expect, it } from "vitest";
import {
  BASE_TOKEN_NAMES,
  THEME_TOKEN_NAMES,
  TOKEN_NAMES,
  base,
  dark,
  light,
  resolveTheme,
} from "./index";

const themes = [
  ["light", resolveTheme(light)],
  ["dark", resolveTheme(dark)],
] as const;

describe("token sources", () => {
  it("every declared theme token has a value in both themes", () => {
    for (const [themeName, theme] of themes) {
      for (const name of THEME_TOKEN_NAMES) {
        expect(theme[name], `${themeName}.${name}`).toBeTruthy();
      }
    }
  });

  it("every declared base token has a value", () => {
    for (const name of BASE_TOKEN_NAMES) {
      expect(base[name], `base.${name}`).toBeTruthy();
    }
  });

  it("every token is reachable in both themes", () => {
    for (const [themeName, theme] of themes) {
      for (const name of TOKEN_NAMES) {
        expect(theme[name], `${themeName}.${name}`).toBeTruthy();
      }
    }
  });

  it("light and dark actually differ", () => {
    expect(light).not.toEqual(dark);
    expect(light.background).toBe("#ffffff");
    expect(dark.background).toBe("#09090b");
  });

  it("carries the structural scales", () => {
    expect(base.radiusSm).toBe("4px");
    expect(base.radiusMd).toBe("6px");
    expect(base.radiusLg).toBe("8px");
    expect(base.radiusXl).toBe("12px");
    expect(base.borderWidth).toBe("1px");
    expect(base.space1).toBe("4px");
    expect(base.space4).toBe("16px");
    expect(base.space8).toBe("32px");
    expect(base.durationFast).toBe("120ms");
    expect(base.easeStandard).toContain("cubic-bezier");
  });

  it("lets structural tokens vary per theme (shadows)", () => {
    expect(light.shadowLg).not.toBe(dark.shadowLg);
    expect(light.shadowLg).toContain("rgba(9, 9, 11,");
    expect(dark.shadowLg).toContain("rgba(0, 0, 0,");
  });

  it("themes carry the themeable scrim and focus ring", () => {
    expect(light.overlay).toBe("rgba(9, 9, 11, 0.45)");
    expect(dark.overlay).toBe("rgba(0, 0, 0, 0.65)");
    expect(light.ring).toBe("#71717a");
    expect(dark.ring).toBe("#a1a1aa");
  });

  it("keeps the five chart colours distinct in each theme", () => {
    for (const [, theme] of themes) {
      const charts = [theme.chart1, theme.chart2, theme.chart3, theme.chart4, theme.chart5];
      expect(new Set(charts).size).toBe(5);
    }
  });
});

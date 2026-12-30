import { describe, expect, it } from "vitest";
import { themes } from "./themes";
import { OPTIONAL_TOKEN_NAMES, type OptionalTokenName } from "./types";

/** A colour anywhere in the value, or a reference to a token that may hold one. */
const PAINT =
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklab|oklch|color-mix)\(|\b(?:transparent|currentColor|black|white)\b|var\(--(?!space|radius|border-width|font|duration|ease)/i;

/** A shadow counts even as `none`: it still replaces what dark would have drawn. */
const paints = (name: OptionalTokenName, value: string) =>
  /shadow/i.test(name) || PAINT.test(value);

// A theme's light block sits on :root, so a value dark does not repeat shows through.
describe.each(Object.entries(themes))("%s theme", (_, theme) => {
  it("sets in dark every optional colour and shadow that light sets", () => {
    const leaked = OPTIONAL_TOKEN_NAMES.filter((name) => {
      const value = theme.light[name];
      return value !== undefined && paints(name, value) && theme.dark[name] === undefined;
    });
    expect(leaked).toEqual([]);
  });
});

/** A border width that draws no side, such as `0px`. */
const noBorder = (width: string) => width.split(/\s+/).every((side) => parseFloat(side) === 0);

// Forced colors removes box-shadows, so an edge drawn only with one disappears.
describe.each(Object.entries(themes))("%s theme", (_, theme) => {
  it("sets a forced-colors border when it draws fields or cards without one", () => {
    const missing = (["light", "dark"] as const).filter((mode) => {
      const { fieldBorderWidth, cardBorderWidth, forcedColorsBorderWidth } = theme[mode];
      const borderless = [fieldBorderWidth, cardBorderWidth].some(
        (width) => width !== undefined && noBorder(width),
      );
      return borderless && (forcedColorsBorderWidth ?? "0px") === "0px";
    });
    expect(missing).toEqual([]);
  });
});

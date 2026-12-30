/*
 * The theme stylesheets apply to the whole page, one at a time. The explorer
 * shows them side by side, so this rewrites the installed files to apply to
 * `[data-style-scope="<id>"]` instead of the root.
 */
import { themes } from "./nav";

const files = import.meta.glob<string>("../lib/*.css", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** The light and dark declarations; the third block repeats dark for system mode. */
function blocks(id: string) {
  const css = files[`../lib/${id}.css`]?.replace(/\/\*[\s\S]*?\*\//g, "") ?? "";
  const [light = "", dark = ""] = [...css.matchAll(/\{([^{}]*)\}/g)].map((match) => match[1]);
  return { light, dark };
}

export function scopedStyles(): string {
  const base = blocks("tokens");
  const all = Object.values(files).join("\n");
  // The page's own theme is inherited by every scope: clear what a theme leaves unset.
  const names = new Set([...all.matchAll(/^\s+(--[\w-]+):/gm)].map((match) => match[1]));
  const reset = [...names].map((name) => `${name}:initial;`).join("");

  const rules = ["default", ...themes.map((theme) => theme.id)].map((id) => {
    const theme = id === "default" ? { light: "", dark: "" } : blocks(id);
    const scope = `[data-style-scope="${id}"]`;
    const dark = base.dark + theme.light + theme.dark;
    return `${scope}{${base.light}${theme.light}}
[data-theme="dark"] ${scope}{${dark}}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) ${scope}{${dark}}}`;
  });
  return `[data-style-scope]{${reset}}\n${rules.join("\n")}`;
}

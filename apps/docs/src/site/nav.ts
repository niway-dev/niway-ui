/* The guides, in sidebar order. Their text lives in the repository (see guides-loader.ts). */
export const guides = [
  { id: "installation", title: "Installation" },
  { id: "theming", title: "Theming" },
  { id: "updating", title: "Updating" },
  { id: "state-styling", title: "State styling" },
] as const;

/*
 * Themes: token values over the default ones, each with its own page and an
 * entry in the header select. `summary` and `fonts` are what its page says.
 */
export const themes = [
  {
    id: "neobrutalism",
    name: "Neobrutalism",
    summary: "Thick ink borders, hard offset shadows, small radii, heavy type and one loud yellow.",
    fonts: "Archivo and JetBrains Mono",
  },
  {
    id: "glacier",
    name: "Glacier",
    summary: "Translucent surfaces, large radii, pill buttons, diffuse shadows and springy motion.",
    fonts: null,
  },
  {
    id: "kaipu",
    name: "Kaipu",
    summary:
      "Deep black, one pink, hairlines, short radii and a pink glow under the primary button.",
    fonts: "Geist and Geist Mono",
  },
  {
    id: "laqi",
    name: "Laqi",
    summary: "Violet, magenta and mint: a monospaced interface with serif titles on a dotted page.",
    fonts: "JetBrains Mono and Source Serif 4",
  },
  {
    id: "port-watcher",
    name: "Port Watcher",
    summary: "A night monitor panel: plum surfaces, pink for the action and cyan for focus.",
    fonts: "Geist and Geist Mono",
  },
  {
    id: "rumik",
    name: "Rumik",
    summary:
      "Stone and paper: warm near-monochrome, an ink primary button and blue only for focus.",
    fonts: "Geist",
  },
  {
    id: "terminal",
    name: "Terminal",
    summary: "Monospace, square, no shadows, phosphor green, upper case and almost no motion.",
    fonts: "JetBrains Mono",
  },
  {
    id: "editorial",
    name: "Editorial",
    summary: "Print: serif, paper, ink rules, one red and no shadows.",
    fonts: "Source Serif 4",
  },
  {
    id: "clay",
    name: "Clay",
    summary: "Soft pastel volume: round shapes, inner shadows, tall controls and bouncy motion.",
    fonts: "Nunito",
  },
  {
    id: "anime",
    name: "Anime",
    summary:
      "Cel shading: ink outlines, flat bright colour with one hard band of shade, and speed lines behind the page.",
    fonts: "Nunito",
  },
  {
    id: "blueprint",
    name: "Blueprint",
    summary:
      "A technical drawing: white lines on Prussian blue in dark, blue on pale paper in light, double frames and a grid.",
    fonts: "JetBrains Mono",
  },
  {
    id: "risograph",
    name: "Risograph",
    summary:
      "A two-ink print: navy and orange on uncoated paper, halftone dots and the second ink out of register.",
    fonts: "Archivo and JetBrains Mono",
  },
  {
    id: "cut-paper",
    name: "Cut paper",
    summary:
      "Layers of coloured paper: no outlines, a second sheet under each card and button, and fields cut out of the sheet.",
    fonts: "Fredoka",
  },
  {
    id: "pixel-art",
    name: "Pixel art",
    summary:
      "An 8-bit game menu: stepped corners, bevelled buttons, pixel titles and motion that moves in steps.",
    fonts: "Pixelify Sans and JetBrains Mono",
  },
  {
    id: "embroidery",
    name: "Embroidery",
    summary:
      "Felt patches sewn on linen: running-stitch borders, satin-stitch bars and a woven page.",
    fonts: "Nunito and Source Serif 4",
  },
  {
    id: "outline",
    name: "Outline",
    summary: "Line drawing: one ink, one line weight, hollow buttons, no fills and no shadows.",
    fonts: "Geist and Geist Mono",
  },
] as const;

export type ThemeId = (typeof themes)[number]["id"];

export const guideHref = (id: string) => `/docs/${id}/`;
export const themeHref = (id: string) => `/themes/${id}/`;
export const componentHref = (name: string) => `/components/${name}/`;

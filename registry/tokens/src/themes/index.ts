import { clay } from "./clay";
import { editorial } from "./editorial";
import { glacier } from "./glacier";
import { kaipu } from "./kaipu";
import { laqi } from "./laqi";
import { neobrutalism } from "./neobrutalism";
import { portWatcher } from "./port-watcher";
import { rumik } from "./rumik";
import { terminal } from "./terminal";
import { anime } from "./anime";
import { blueprint } from "./blueprint";
import { risograph } from "./risograph";
import { cutPaper } from "./cut-paper";
import { pixelArt } from "./pixel-art";
import { embroidery } from "./embroidery";
import { outline } from "./outline";
import type { ThemeTokens } from "../types";

/** Every second theme, by the name its stylesheet and registry item carry. */
export const themes: Record<string, { light: ThemeTokens; dark: ThemeTokens }> = {
  neobrutalism: neobrutalism,
  glacier: glacier,
  kaipu: kaipu,
  laqi: laqi,
  "port-watcher": portWatcher,
  rumik: rumik,
  terminal: terminal,
  editorial: editorial,
  clay: clay,
  anime: anime,
  blueprint: blueprint,
  risograph: risograph,
  "cut-paper": cutPaper,
  "pixel-art": pixelArt,
  embroidery: embroidery,
  outline: outline,
};

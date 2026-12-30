/*
 * Switches the site between the default tokens and a theme. Every theme's
 * stylesheet is in every page, disabled with `media="not all"` (see
 * Base.astro), so picking one is one attribute. They are the installed files a
 * consumer gets.
 */
import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";

import { DrawerSelect } from "@/components/ui/drawer-select";
import { themes } from "./nav";

const styles = stylex.create({
  box: { width: 180 },
});

export const styleItems = [
  { value: "default", label: "Default", description: "The tokens without a theme: neutral greys." },
  ...themes.map((theme) => ({ value: theme.id, label: theme.name, description: theme.summary })),
];

/** Also read by the inline script in Base.astro, which applies it before paint. */
const storageKey = "niway-style";
/** Keeps the selects of one page in step; `storage` only reaches other tabs. */
const changed = "niway-style-change";

const sheets = () => [...document.querySelectorAll<HTMLStyleElement>("style[data-niway-style]")];

const known = (value: string | null | undefined) =>
  styleItems.some((item) => item.value === value) ? (value as string) : "default";

/** The stored choice; with storage blocked, whatever the page shows now. */
function current(): string {
  try {
    return known(localStorage.getItem(storageKey));
  } catch {
    return known(sheets().find((sheet) => sheet.media === "all")?.dataset["niwayStyle"]);
  }
}

function show(choice: string) {
  for (const sheet of sheets()) {
    sheet.media = sheet.dataset["niwayStyle"] === choice ? "all" : "not all";
  }
}

/** The style the page shows, and the way to change it; every control on the page follows. */
export function useSiteStyle() {
  // Unknown until the script runs, as in the light/dark switch.
  const [choice, setChoice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const stored = current();
      show(stored);
      setChoice(stored);
    };
    sync();
    const events = ["pageshow", "storage", changed];
    for (const event of events) window.addEventListener(event, sync);
    return () => {
      for (const event of events) window.removeEventListener(event, sync);
    };
  }, []);

  const pick = (next: string) => {
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // Storage can be blocked; the choice then lasts until the next page load.
    }
    show(next);
    setChoice(next);
    window.dispatchEvent(new Event(changed));
  };

  return [choice, pick] as const;
}

export default function ThemeSelect({ label = "Style" }: { label?: string }) {
  const [choice, pick] = useSiteStyle();

  return (
    <div data-js-only="" {...stylex.props(styles.box)}>
      <DrawerSelect
        aria-label={label}
        items={styleItems}
        onValueChange={pick}
        placeholder="Theme"
        title="Choose a theme"
        value={choice}
      />
    </div>
  );
}

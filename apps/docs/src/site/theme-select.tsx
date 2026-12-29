/*
 * Switches the site between the default tokens and a theme. Every theme's
 * stylesheet is in every page, disabled with `media="not all"` (see
 * Base.astro), so picking one is one attribute. They are the installed files a
 * consumer gets.
 */
import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { themes } from "./nav";

const styles = stylex.create({
  box: { width: 180 },
});

const items = [
  { value: "default", label: "Default" },
  ...themes.map((theme) => ({ value: theme.id, label: theme.name })),
];

/** Also read by the inline script in Base.astro, which applies it before paint. */
const storageKey = "niway-style";
/** Keeps the selects of one page in step; `storage` only reaches other tabs. */
const changed = "niway-style-change";

const sheets = () => [...document.querySelectorAll<HTMLStyleElement>("style[data-niway-style]")];

const known = (value: string | null | undefined) =>
  items.some((item) => item.value === value) ? (value as string) : "default";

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

export default function ThemeSelect({ label = "Style" }: { label?: string }) {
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

  return (
    <div data-js-only="" {...stylex.props(styles.box)}>
      <Select items={items} value={choice} onValueChange={(next) => next && pick(next as string)}>
        <SelectTrigger aria-label={label}>
          <SelectValue placeholder="Theme" />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/*
 * Switches the site between the default tokens and the neobrutalism theme. The
 * theme's stylesheet is in every page, disabled with `media="not all"` (see
 * Base.astro), so picking it is one attribute. It is the installed
 * `neobrutalism.css`, the file a consumer gets.
 */
import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  group: { display: "flex", flexWrap: "wrap", gap: layout.space1 },
});

const options = [
  { value: "default", label: "Default" },
  { value: "neobrutalism", label: "Neobrutalism" },
] as const;
type Choice = (typeof options)[number]["value"];

/** Also read by the inline script in Base.astro, which applies it before paint. */
const storageKey = "niway-style";
/** Keeps the switches of one page in step; `storage` only reaches other tabs. */
const changed = "niway-style-change";

const sheet = () => document.getElementById("niway-neobrutalism") as HTMLStyleElement | null;

/** The stored choice; with storage blocked, whatever the page shows now. */
function current(): Choice {
  try {
    return localStorage.getItem(storageKey) === "neobrutalism" ? "neobrutalism" : "default";
  } catch {
    return sheet()?.media === "all" ? "neobrutalism" : "default";
  }
}

function show(choice: Choice) {
  const element = sheet();
  if (element) element.media = choice === "neobrutalism" ? "all" : "not all";
}

export default function StyleSwitch({ label = "Style" }: { label?: string }) {
  // Unknown until the script runs, as in the light/dark switch.
  const [choice, setChoice] = useState<Choice | null>(null);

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

  const pick = (next: Choice) => {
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
    <div role="group" aria-label={label} data-js-only="" {...stylex.props(styles.group)}>
      {options.map((option) => (
        <Button
          key={option.value}
          size="sm"
          variant={choice === option.value ? "default" : "outline"}
          aria-pressed={choice === null ? undefined : choice === option.value}
          onClick={() => pick(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

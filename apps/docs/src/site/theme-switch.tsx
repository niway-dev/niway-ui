import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  group: { display: "flex", gap: layout.space1 },
});

const modes = ["light", "dark", "system"] as const;
type Mode = (typeof modes)[number];

/** Also read by the inline script in Base.astro, which applies it before paint. */
const storageKey = "niway-theme";

const isMode = (value: unknown): value is Mode => modes.includes(value as Mode);

/** The stored choice; with storage blocked, whatever the page shows now. */
function storedMode(): Mode {
  try {
    const stored = localStorage.getItem(storageKey);
    return isMode(stored) ? stored : "system";
  } catch {
    const shown = document.documentElement.getAttribute("data-theme");
    return isMode(shown) ? shown : "system";
  }
}

function show(mode: Mode) {
  const root = document.documentElement;
  if (mode === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", mode);
}

function store(mode: Mode) {
  try {
    localStorage.setItem(storageKey, mode);
  } catch {
    // Storage can be blocked; the choice then lasts until the next page load.
  }
}

export default function ThemeSwitch() {
  // Unknown until the script runs: the server cannot know the stored choice, so
  // no button claims to be pressed before then.
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    const sync = () => {
      const stored = storedMode();
      show(stored);
      setMode(stored);
    };
    sync();
    // Back from the back/forward cache, and a choice made in another tab.
    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <div role="group" aria-label="Theme" data-js-only="" {...stylex.props(styles.group)}>
      {modes.map((option) => (
        <Button
          key={option}
          size="sm"
          variant={mode === option ? "default" : "outline"}
          aria-pressed={mode === null ? undefined : mode === option}
          onClick={() => {
            show(option);
            store(option);
            setMode(option);
          }}
        >
          {option[0]?.toUpperCase() + option.slice(1)}
        </Button>
      ))}
    </div>
  );
}

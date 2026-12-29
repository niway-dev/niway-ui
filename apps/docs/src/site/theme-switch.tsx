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

function apply(mode: Mode) {
  const root = document.documentElement;
  if (mode === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", mode);
  try {
    localStorage.setItem(storageKey, mode);
  } catch {
    // Storage can be blocked; the choice then lasts until the next page load.
  }
}

export default function ThemeSwitch() {
  const [mode, setMode] = useState<Mode>("system");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") setMode(current);
  }, []);

  return (
    <div role="group" aria-label="Theme" data-js-only="" {...stylex.props(styles.group)}>
      {modes.map((option) => (
        <Button
          key={option}
          size="sm"
          variant={mode === option ? "default" : "outline"}
          aria-pressed={mode === option}
          onClick={() => {
            setMode(option);
            apply(option);
          }}
        >
          {option[0]?.toUpperCase() + option.slice(1)}
        </Button>
      ))}
    </div>
  );
}

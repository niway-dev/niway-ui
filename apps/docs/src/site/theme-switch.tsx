import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";

import { colors, layout, motion, radius, shadows, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  // The look of segmented tabs; the buttons stay buttons, because they switch no panel.
  group: {
    backgroundColor: colors.tabsListBackground,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderStyle: "solid",
    borderWidth: layout.tabsListBorderWidth,
    boxShadow: shadows.tabsList,
    boxSizing: "border-box",
    display: "flex",
    gap: layout.tabsGap,
    padding: layout.tabsListPadding,
  },
  option: {
    backgroundColor: {
      '[aria-pressed="true"]': colors.tabsActiveBackground,
      default: "transparent",
      "@media (forced-colors: active)": {
        '[aria-pressed="true"]': "Highlight",
        default: "transparent",
      },
    },
    borderColor: colors.border,
    borderInlineEndWidth: { ":last-child": 0, default: layout.tabsDividerWidth },
    borderBlockWidth: 0,
    borderInlineStartWidth: 0,
    borderRadius: radius.tabs,
    borderStyle: "solid",
    boxShadow: { '[aria-pressed="true"]': shadows.tabsActive, default: "none" },
    boxSizing: "border-box",
    color: {
      ":hover": colors.foreground,
      '[aria-pressed="true"]': colors.tabsActiveForeground,
      default: colors.tabsForeground,
      "@media (forced-colors: active)": {
        '[aria-pressed="true"]': "HighlightText",
        default: "CanvasText",
      },
    },
    cursor: "pointer",
    fontFamily: typography.fontSans,
    fontSize: 13,
    fontVariantCaps: typography.labelCaps,
    fontWeight: typography.weightTab,
    forcedColorAdjust: { '[aria-pressed="true"]': "none", default: "auto" },
    height: `calc(${layout.tabsHeight} - 4px)`,
    letterSpacing: typography.labelLetterSpacing,
    lineHeight: "20px",
    outlineColor: colors.ring,
    outlineOffset: -2,
    outlineStyle: { ":focus-visible": "solid", default: "none" },
    outlineWidth: 2,
    paddingBlock: 0,
    paddingInline: layout.space3,
    textTransform: typography.labelTransform,
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    transitionProperty: "background-color, box-shadow, color",
    transitionTimingFunction: motion.easeStandard,
  },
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
        <button
          key={option}
          type="button"
          aria-pressed={mode === null ? undefined : mode === option}
          onClick={() => {
            show(option);
            store(option);
            setMode(option);
          }}
          {...stylex.props(styles.option)}
        >
          {option[0]?.toUpperCase() + option.slice(1)}
        </button>
      ))}
    </div>
  );
}

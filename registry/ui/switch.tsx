"use client";

/*
 * Derived from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and
 * shadcn-labs/shadcn-cssinjs (MIT, Copyright (c) 2026 Shadcn Labs).
 * License texts: https://github.com/niway-dev/niway-ui/blob/main/NOTICE
 *
 * An on/off setting that applies at once. The unchecked track is outlined with
 * `ring` and its thumb drawn in `mutedForeground`, so both clear 3:1 against
 * the page in every theme. It takes its accessible name like Checkbox: a
 * `<label>`, a `<Field.Label>` in the same `Field`, `aria-label` or
 * `aria-labelledby`.
 */

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";

import { colors, layout, motion } from "@/lib/tokens.stylex";

const styles = stylex.create({
  root: {
    "::after": {
      bottom: -8,
      content: '""',
      left: -8,
      position: "absolute",
      right: -8,
      top: -8,
    },
    alignItems: "center",
    backgroundColor: {
      "[data-checked]": colors.primary,
      "[data-invalid][data-invalid][data-checked]": colors.destructive,
      '[aria-invalid="true"][aria-invalid="true"][data-checked]': colors.destructive,
      default: colors.input,
    },
    borderColor: {
      "[data-checked]": colors.primary,
      "[data-invalid][data-invalid]": colors.destructive,
      '[aria-invalid="true"][aria-invalid="true"]': colors.destructive,
      default: colors.ring,
    },
    borderRadius: 9999,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    boxShadow: {
      ":focus-visible": `0 0 0 3px color-mix(in oklab, ${colors.ring} 50%, transparent)`,
      default: null,
      "[data-invalid][data-invalid]": `0 0 0 3px color-mix(in oklab, ${colors.destructive} 20%, transparent)`,
      '[aria-invalid="true"][aria-invalid="true"]': `0 0 0 3px color-mix(in oklab, ${colors.destructive} 20%, transparent)`,
      "[data-invalid][data-invalid]:focus-visible": `0 0 0 3px color-mix(in oklab, ${colors.destructive} 55%, transparent)`,
      '[aria-invalid="true"][aria-invalid="true"]:focus-visible': `0 0 0 3px color-mix(in oklab, ${colors.destructive} 55%, transparent)`,
    },
    boxSizing: "border-box",
    cursor: {
      "[data-disabled]": "not-allowed",
      "[data-readonly]": "default",
      default: "pointer",
    },
    display: "inline-flex",
    flexShrink: 0,
    margin: 0,
    opacity: {
      "[data-disabled]": 0.5,
      default: 1,
    },
    outline: "none",
    padding: 2,
    position: "relative",
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    transitionProperty: "background-color, border-color, box-shadow",
    transitionTimingFunction: motion.easeStandard,
  },
  thumb: {
    backgroundColor: {
      "[data-checked]": colors.primaryForeground,
      default: colors.mutedForeground,
    },
    borderRadius: 9999,
    display: "block",
    pointerEvents: "none",
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    // The margin, not a transform, moves the thumb, so it mirrors in RTL.
    transitionProperty: "margin-inline-start, background-color",
    transitionTimingFunction: motion.easeStandard,
  },
});

// The box grows with the border width, so a thick-bordered theme keeps the thumb inside.
const sizes = stylex.create({
  default: {
    height: `calc(18px + 2 * ${layout.borderWidth})`,
    width: `calc(32px + 2 * ${layout.borderWidth})`,
  },
  sm: {
    height: `calc(14px + 2 * ${layout.borderWidth})`,
    width: `calc(24px + 2 * ${layout.borderWidth})`,
  },
});

const thumbSizes = stylex.create({
  default: {
    height: 14,
    marginInlineStart: { "[data-checked]": 14, default: 0 },
    width: 14,
  },
  sm: {
    height: 10,
    marginInlineStart: { "[data-checked]": 10, default: 0 },
    width: 10,
  },
});

export type SwitchProps = Omit<SwitchPrimitive.Root.Props, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
  size?: "sm" | "default";
};

const Switch = ({ size = "default", style, ...props }: SwitchProps) => (
  <SwitchPrimitive.Root
    data-slot="switch"
    data-size={size}
    {...stylex.props(styles.root, sizes[size], style)}
    {...props}
  >
    <SwitchPrimitive.Thumb
      data-slot="switch-thumb"
      {...stylex.props(styles.thumb, thumbSizes[size])}
    />
  </SwitchPrimitive.Root>
);

export { Switch };

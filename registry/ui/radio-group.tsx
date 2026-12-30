"use client";

/*
 * Derived from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and
 * shadcn-labs/shadcn-cssinjs (MIT, Copyright (c) 2026 Shadcn Labs).
 * License texts: https://github.com/niway-dev/niway-ui/blob/main/NOTICE
 *
 * A Base UI RadioGroup is a `role="radiogroup"` container of
 * `role="radio"` items, each a span with a visually hidden radio input
 * beside it. Name the group with `aria-labelledby`, `aria-label`, or a
 * `<Field.Label>` in the same `Field`; name each item with a wrapping
 * `<label>`, a sibling `<label htmlFor>`, `aria-label` or `aria-labelledby`.
 * Mark it invalid with `<Field invalid>`, or `aria-invalid` on each item.
 *
 * Inside a `Field`, Base UI would give every radio the field's label as its
 * name, even over its own `<label>`. Wrap each option in `FieldItem` (the
 * `field` item's Base UI `Field.Item`) so it keeps its own label, with
 * `FieldLabel` beside the item: around a disabled one it dims it twice.
 *
 * State comes from Base UI's `data-checked`, `data-disabled` and
 * `data-invalid` attributes (and an explicit `aria-invalid="true"`), never
 * from a render callback. The dot is a background, so forced colors draws
 * the checked fill and dot in system colours; keyboard focus keeps a system
 * outline because the box-shadow ring is erased there.
 */

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";

import { colors, layout, motion, radius } from "@/lib/tokens.stylex";

const styles = stylex.create({
  group: {
    display: "flex",
    flexDirection: "column",
    gap: layout.space3,
  },
  item: {
    "::after": {
      bottom: `calc(-1 * max(0px, (30px - (${layout.choiceSize} - 2 * ${layout.borderWidth})) / 2))`,
      content: '""',
      left: `calc(-1 * max(0px, (38px - (${layout.choiceSize} - 2 * ${layout.borderWidth})) / 2))`,
      position: "absolute",
      right: `calc(-1 * max(0px, (38px - (${layout.choiceSize} - 2 * ${layout.borderWidth})) / 2))`,
      top: `calc(-1 * max(0px, (30px - (${layout.choiceSize} - 2 * ${layout.borderWidth})) / 2))`,
    },
    alignItems: "center",
    backgroundColor: {
      "[data-checked]": colors.primary,
      "[data-invalid][data-invalid][data-checked]": colors.destructive,
      '[aria-invalid="true"][aria-invalid="true"][data-checked]': colors.destructive,
      default: colors.background,
      "@media (forced-colors: active)": {
        "[data-checked]": "Highlight",
        // Disabled wins over invalid: it needs one selector more.
        "[data-disabled][data-disabled][data-disabled][data-checked]": "GrayText",
        "[data-invalid][data-invalid][data-checked]": "Highlight",
        '[aria-invalid="true"][aria-invalid="true"][data-checked]': "Highlight",
        default: "Canvas",
      },
    },
    borderColor: {
      "[data-checked]": colors.primaryOutline,
      "[data-invalid][data-invalid]": colors.destructive,
      '[aria-invalid="true"][aria-invalid="true"]': colors.destructive,
      default: colors.input,
      "@media (forced-colors: active)": {
        "[data-checked]": "Highlight",
        "[data-disabled][data-disabled][data-disabled]": "GrayText",
        "[data-invalid][data-invalid][data-checked]": "Highlight",
        '[aria-invalid="true"][aria-invalid="true"][data-checked]': "Highlight",
        default: "CanvasText",
      },
    },
    borderRadius: radius.full,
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
      ":disabled": "not-allowed",
      default: "pointer",
    },
    display: "flex",
    flexShrink: 0,
    justifyContent: "center",
    opacity: {
      "[data-disabled]": 0.5,
      ":disabled": 0.5,
      default: 1,
    },
    outlineColor: "Highlight",
    outlineOffset: 2,
    outlineStyle: {
      default: "none",
      "@media (forced-colors: active)": {
        ":focus-visible": "solid",
        default: "none",
      },
    },
    outlineWidth: 2,
    padding: 0,
    position: "relative",
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    transitionProperty: "background-color, border-color, box-shadow, color",
    transitionTimingFunction: motion.easeStandard,
    height: layout.choiceSize,
    width: layout.choiceSize,
  },
  dot: {
    backgroundColor: {
      default: colors.primaryForeground,
      "@media (forced-colors: active)": {
        "[data-disabled][data-disabled]": "Canvas",
        default: "HighlightText",
      },
    },
    borderRadius: radius.full,
    display: "block",
    height: layout.choiceDotSize,
    pointerEvents: "none",
    width: layout.choiceDotSize,
  },
});

export type RadioGroupProps<Value = unknown> = Omit<
  RadioGroupPrimitive.Props<Value>,
  "className" | "style"
> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

function RadioGroup<Value = unknown>({ style, ...props }: RadioGroupProps<Value>) {
  return (
    <RadioGroupPrimitive<Value>
      data-slot="radio-group"
      {...stylex.props(styles.group, style)}
      {...props}
    />
  );
}

export type RadioGroupItemProps = Omit<RadioPrimitive.Root.Props, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

const RadioGroupItem = ({ style, ...props }: RadioGroupItemProps) => (
  <RadioPrimitive.Root
    data-slot="radio-group-item"
    {...stylex.props(styles.item, style)}
    {...props}
  >
    <RadioPrimitive.Indicator data-slot="radio-group-indicator" {...stylex.props(styles.dot)} />
  </RadioPrimitive.Root>
);

export { RadioGroup, RadioGroupItem };

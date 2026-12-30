"use client";

/*
 * A text field with things inside it. InputGroup draws the box and reads the
 * state of the InputGroupInput in it with `:has`; the input draws no box of its
 * own. An InputGroupAddon sits before or after the input: `inline` for an icon,
 * a key or a small button, `cell` for a shaded prefix or suffix.
 *
 * InputGroupInput is a Base UI Input, so a Field labels it, describes it and
 * marks it invalid or disabled.
 */

import { Input as InputPrimitive } from "@base-ui/react/input";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import type * as React from "react";

import { fieldControlStyles } from "@/lib/field-control";
import { colors, layout, motion, radius, shadows, typography } from "@/lib/tokens.stylex";

const controlSelector = '[data-slot="input-group-input"]';

// A cell's outer corners follow the inside of the field's border, so its fill
// does not poke out. `overflow: hidden` on the field would do that too, but it
// would cut the focus ring of a button inside.
const cellRadius = `max(0px, ${radius.field} - ${layout.borderWidth})`;

const styles = stylex.create({
  // States are read from the input only, so a focused or disabled button in an
  // addon does not change the field. The `:has` rules share one priority, so
  // the invalid ones nest `:hover` and focus to beat both; the `:where()` keeps
  // the disabled check from making the plain hover rule stronger than them.
  group: {
    alignItems: "stretch",
    backgroundColor: {
      ':has([data-slot="input-group-input"]:disabled)': `color-mix(in oklab, ${colors.muted} 50%, ${colors.background})`,
      ':has([data-slot="input-group-input"][readonly])': `color-mix(in oklab, ${colors.muted} 50%, ${colors.background})`,
      default: colors.fieldBackground,
    },
    borderColor: {
      ':has([data-slot="input-group-input"]:focus-visible)': colors.ring,
      ':has([data-slot="input-group-input"][data-invalid])': {
        ':has([data-slot="input-group-input"]:focus-visible)': colors.destructive,
        ":hover": colors.destructive,
        default: colors.destructive,
      },
      ':has([data-slot="input-group-input"][aria-invalid="true"])': {
        ':has([data-slot="input-group-input"]:focus-visible)': colors.destructive,
        ":hover": colors.destructive,
        default: colors.destructive,
      },
      ':hover:where(:not(:has([data-slot="input-group-input"]:disabled)))': colors.ring,
      default: colors.input,
      // Forced colors paints an author's border in the text colour, so a
      // disabled field has to ask for the disabled one.
      "@media (forced-colors: active)": {
        ':has([data-slot="input-group-input"]:disabled)': "GrayText",
        default: null,
      },
    },
    borderRadius: radius.field,
    borderStyle: "solid",
    // A theme with borderless fields sets a width here: forced colors erases the shadow.
    borderWidth: {
      default: layout.fieldBorderWidth,
      "@media (forced-colors: active)": layout.forcedFieldBorderWidth,
    },
    boxShadow: {
      ':has([data-slot="input-group-input"]:focus-visible)': shadows.fieldFocus,
      ':has([data-slot="input-group-input"][data-invalid])': {
        ':has([data-slot="input-group-input"]:focus-visible)': shadows.fieldInvalidFocus,
        default: shadows.fieldInvalid,
      },
      ':has([data-slot="input-group-input"][aria-invalid="true"])': {
        ':has([data-slot="input-group-input"]:focus-visible)': shadows.fieldInvalidFocus,
        default: shadows.fieldInvalid,
      },
      default: shadows.field,
    },
    boxSizing: "border-box",
    color: {
      default: colors.foreground,
      "@media (forced-colors: active)": {
        ':has([data-slot="input-group-input"]:disabled)': "GrayText",
        default: null,
      },
    },
    cursor: {
      ':has([data-slot="input-group-input"]:disabled)': "not-allowed",
      ':has([data-slot="input-group-input"][readonly])': "default",
      default: "text",
    },
    display: "flex",
    height: layout.controlHeight,
    minWidth: 0,
    opacity: {
      ':has([data-slot="input-group-input"]:disabled)': 0.5,
      default: 1,
    },
    // Forced colors erases the shadow that shows focus.
    outlineColor: {
      default: "transparent",
      "@media (forced-colors: active)": "Highlight",
    },
    outlineOffset: 2,
    outlineStyle: {
      default: "none",
      "@media (forced-colors: active)": {
        ':has([data-slot="input-group-input"]:focus-visible)': "solid",
        default: "none",
      },
    },
    outlineWidth: 2,
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    transitionProperty: "background-color, border-color, box-shadow, opacity",
    transitionTimingFunction: motion.easeStandard,
    width: "100%",
  },
  // Takes the text rules of `fieldControlStyles.control` and drops its box.
  input: {
    backgroundColor: "transparent",
    borderRadius: 0,
    borderStyle: "none",
    borderWidth: 0,
    boxShadow: "none",
    cursor: {
      ":disabled": "not-allowed",
      "[readonly]": "default",
      default: "text",
    },
    flex: 1,
    margin: 0,
    minWidth: 0,
    // The field is already dimmed; dimming the input again would multiply.
    opacity: 1,
    // The field draws the focus outline; the control rules would add a second one.
    outlineStyle: "none",
    paddingBlock: 0,
    paddingInline: layout.space3,
    transitionProperty: "color",
  },
  // `order` places an addon by its `align`, wherever it is written.
  addon: {
    alignItems: "center",
    display: "flex",
    flexShrink: 0,
    fontFamily: typography.fontSans,
    fontSize: typography.sizeControl,
    gap: layout.space2,
    lineHeight: "20px",
    whiteSpace: "nowrap",
  },
  start: {
    order: -1,
  },
  end: {
    order: 1,
  },
  inlineStart: {
    paddingInlineStart: layout.space3,
  },
  inlineEnd: {
    paddingInlineEnd: layout.space3,
  },
  cell: {
    backgroundColor: colors.fieldAddonBackground,
    // The rule takes whatever colour the field's border has in this state.
    borderColor: "inherit",
    borderStyle: "solid",
    borderWidth: 0,
    fontFamily: typography.fieldAddonFont,
    fontWeight: typography.weightFieldAddon,
    paddingInline: layout.space3,
  },
  cellStart: {
    borderEndStartRadius: cellRadius,
    borderInlineEndWidth: layout.fieldAddonDividerWidth,
    borderStartStartRadius: cellRadius,
  },
  cellEnd: {
    borderEndEndRadius: cellRadius,
    borderInlineStartWidth: layout.fieldAddonDividerWidth,
    borderStartEndRadius: cellRadius,
  },
});

export type InputGroupProps = Omit<React.ComponentProps<"div">, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

const InputGroup = ({ style, ...props }: InputGroupProps) => (
  <div data-slot="input-group" {...stylex.props(styles.group, style)} {...props} />
);

export type InputGroupInputProps = Omit<InputPrimitive.Props, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

const InputGroupInput = ({ style, ...props }: InputGroupInputProps) => (
  <InputPrimitive
    data-slot="input-group-input"
    {...stylex.props(fieldControlStyles.control, styles.input, style)}
    {...props}
  />
);

export type InputGroupAddonProps = Omit<React.ComponentProps<"div">, "className" | "style"> & {
  /** Which side of the input, in reading order. */
  align?: "inline-start" | "inline-end";
  /** `inline` has no surface of its own; `cell` is a shaded prefix or suffix. */
  variant?: "inline" | "cell";
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

/** A click on one of these is its own; anywhere else it goes to the input. */
const interactive = "button, a, input, select, textarea";

/**
 * True for a click on the addon itself. A click on a control in it is not, nor
 * is one from a popup it opened, which React bubbles here from outside it.
 */
const isAddonClick = ({ currentTarget, target }: React.MouseEvent<HTMLElement>) => {
  const element = target as Element;
  if (!currentTarget.contains(element)) return false;
  const control = element.closest(interactive);
  return control === null || !currentTarget.contains(control);
};

const inputOf = (addon: Element) =>
  addon.closest('[data-slot="input-group"]')?.querySelector<HTMLElement>(controlSelector);

const InputGroupAddon = ({
  align = "inline-start",
  variant = "inline",
  style,
  onClick,
  onMouseDown,
  ...props
}: InputGroupAddonProps) => {
  const start = align === "inline-start";
  return (
    // The click only helps a pointer; the keyboard reaches the input by itself.
    // oxlint-disable-next-line eslint-plugin-jsx-a11y/click-events-have-key-events, eslint-plugin-jsx-a11y/no-static-element-interactions
    <div
      data-align={align}
      data-slot="input-group-addon"
      data-variant={variant}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        // Keeps a focused input from blurring, which would validate the field.
        const input = inputOf(event.currentTarget);
        if (isAddonClick(event) && input === document.activeElement) event.preventDefault();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && isAddonClick(event)) inputOf(event.currentTarget)?.focus();
      }}
      {...stylex.props(
        styles.addon,
        start ? styles.start : styles.end,
        variant === "cell" && styles.cell,
        variant === "cell" && (start ? styles.cellStart : styles.cellEnd),
        variant === "inline" && (start ? styles.inlineStart : styles.inlineEnd),
        style,
      )}
      {...props}
    />
  );
};

export { InputGroup, InputGroupAddon, InputGroupInput };

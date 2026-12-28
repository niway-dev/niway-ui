"use client";

/*
 * Derived from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and
 * shadcn-labs/shadcn-cssinjs (MIT, Copyright (c) 2026 Shadcn Labs).
 * See NOTICE at the repository root.
 */

import type { Button as ButtonPrimitive } from "@base-ui/react/button";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import type * as React from "react";

import { colors, layout, motion, radius, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  base: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: radius.md,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    boxSizing: "border-box",
    cursor: {
      ":disabled": "not-allowed",
      default: "pointer",
    },
    display: "inline-flex",
    flexShrink: 0,
    fontFamily: typography.fontSans,
    fontWeight: 500,
    justifyContent: "center",
    lineHeight: "20px",
    opacity: {
      ":disabled": 0.5,
      default: 1,
    },
    outlineColor: colors.ring,
    outlineOffset: 2,
    outlineStyle: {
      ":focus-visible": "solid",
      default: "none",
    },
    outlineWidth: 2,
    pointerEvents: {
      ":disabled": "none",
      default: null,
    },
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    transitionProperty: "background-color, border-color, color, opacity",
    transitionTimingFunction: motion.easeStandard,
    userSelect: "none",
    whiteSpace: "nowrap",
  },
  disabled: {
    cursor: "not-allowed",
    opacity: 0.5,
  },
  // A link is inline text with no box; this applies after the size.
  linkBox: {
    borderWidth: 0,
    height: "auto",
    paddingBlock: layout.space1,
    paddingInline: 0,
  },
});

const variants = stylex.create({
  default: {
    backgroundColor: colors.primary,
    color: colors.primaryForeground,
  },
  destructive: {
    backgroundColor: `color-mix(in oklab, ${colors.destructive} 10%, transparent)`,
    color: colors.destructive,
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: colors.border,
    color: colors.foreground,
  },
  secondary: {
    backgroundColor: colors.secondary,
    color: colors.secondaryForeground,
  },
  ghost: {
    backgroundColor: "transparent",
    color: colors.foreground,
  },
  link: {
    backgroundColor: "transparent",
    color: colors.primary,
    textDecorationLine: "none",
  },
});

/*
 * Hover is a separate layer applied only while the button is enabled, instead
 * of a `:hover` branch inside every variant. That matches the guard the CSS it
 * replaces had (`:not(:disabled)`). Each `default` repeats the variant's own
 * value and must: a later style that names a property replaces it whole, so
 * `default: null` erases the variant's fill instead of leaving it alone.
 */
const hovers = stylex.create({
  default: {
    backgroundColor: {
      default: colors.primary,
      ":hover": `color-mix(in oklab, ${colors.primary} 90%, transparent)`,
    },
  },
  destructive: {
    backgroundColor: {
      default: `color-mix(in oklab, ${colors.destructive} 10%, transparent)`,
      ":hover": `color-mix(in oklab, ${colors.destructive} 18%, transparent)`,
    },
  },
  outline: {
    backgroundColor: {
      default: "transparent",
      ":hover": colors.accent,
    },
  },
  secondary: {
    backgroundColor: {
      default: colors.secondary,
      ":hover": `color-mix(in oklab, ${colors.secondary} 80%, transparent)`,
    },
  },
  ghost: {
    backgroundColor: {
      default: "transparent",
      ":hover": colors.accent,
    },
    color: {
      default: colors.foreground,
      ":hover": colors.accentForeground,
    },
  },
  link: {
    textDecorationLine: {
      default: "none",
      ":hover": "underline",
    },
  },
});

const sizes = stylex.create({
  default: {
    fontSize: 13,
    gap: layout.space2,
    height: 32,
    paddingBlock: 0,
    paddingInline: layout.space3,
  },
  xs: {
    borderRadius: radius.sm,
    fontSize: 12,
    gap: layout.space1,
    height: 24,
    paddingBlock: 0,
    paddingInline: layout.space2,
  },
  sm: {
    borderRadius: radius.sm,
    fontSize: 12,
    gap: layout.space1,
    height: 28,
    paddingBlock: 0,
    paddingInline: layout.space2,
  },
  lg: {
    fontSize: 14,
    gap: layout.space2,
    height: 36,
    paddingBlock: 0,
    paddingInline: layout.space4,
  },
  icon: {
    height: 32,
    paddingBlock: 0,
    paddingInline: 0,
    width: 32,
  },
  "icon-xs": {
    borderRadius: radius.sm,
    height: 24,
    paddingBlock: 0,
    paddingInline: 0,
    width: 24,
  },
  "icon-sm": {
    borderRadius: radius.sm,
    height: 28,
    paddingBlock: 0,
    paddingInline: 0,
    width: 28,
  },
  "icon-lg": {
    height: 36,
    paddingBlock: 0,
    paddingInline: 0,
    width: 36,
  },
});

export type ButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";

export type ButtonSize =
  | "default"
  | "xs"
  | "sm"
  | "lg"
  | "icon"
  | "icon-xs"
  | "icon-sm"
  | "icon-lg";

export type ButtonProps = Omit<React.ComponentProps<"button">, "className" | "style"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
  render?: ButtonPrimitive.Props["render"];
};

const Button = ({
  variant = "default",
  size = "default",
  type = "button",
  disabled = false,
  style,
  render,
  ...restProps
}: ButtonProps) => {
  const styleProps = stylex.props(
    styles.base,
    variants[variant],
    sizes[size],
    !disabled && hovers[variant],
    disabled && styles.disabled,
    variant === "link" && styles.linkBox,
    style,
  );

  return useRender({
    defaultTagName: "button",
    props: mergeProps(
      {
        className: styleProps.className,
        "data-size": size,
        "data-slot": "button",
        "data-variant": variant,
        disabled: disabled || undefined,
        style: styleProps.style,
        type,
      },
      restProps,
    ),
    render,
    state: {
      disabled,
      size,
      slot: "button" as const,
      variant,
    },
  });
};

export { Button };

"use client";

import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import type * as React from "react";

import { colors, layout, radius, shadows, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  kbd: {
    alignItems: "center",
    backgroundColor: colors.kbdBackground,
    borderColor: colors.border,
    borderRadius: radius.kbd,
    borderStyle: "solid",
    borderWidth: layout.kbdBorderWidth,
    boxShadow: shadows.kbd,
    boxSizing: "border-box",
    color: colors.foreground,
    display: "inline-flex",
    flexShrink: 0,
    fontFamily: typography.fontMono,
    fontSize: 12,
    fontWeight: 400,
    lineHeight: "16px",
    margin: 0,
    paddingBlock: 3,
    paddingInline: 7,
    whiteSpace: "nowrap",
  },
});

export type KbdProps = Omit<React.ComponentProps<"kbd">, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

const Kbd = ({ style, ...props }: KbdProps) => (
  <kbd data-slot="kbd" {...stylex.props(styles.kbd, style)} {...props} />
);

export { Kbd };

"use client";

/*
 * Derived from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and
 * shadcn-labs/shadcn-cssinjs (MIT, Copyright (c) 2026 Shadcn Labs).
 * License texts: https://github.com/niway-dev/niway-ui/blob/main/NOTICE
 *
 * Where the page sits: links to its parents, then the page itself as a chip.
 */

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import type * as React from "react";

import { colors, layout, motion, radius, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  list: {
    alignItems: "center",
    color: colors.mutedForeground,
    display: "flex",
    flexWrap: "wrap",
    fontFamily: typography.fontSans,
    fontSize: 14,
    gap: 10,
    lineHeight: "20px",
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  item: { alignItems: "center", display: "inline-flex", minWidth: 0 },
  link: {
    borderRadius: radius.sm,
    color: colors.foreground,
    outlineColor: colors.ring,
    outlineOffset: 2,
    outlineStyle: { ":focus-visible": "solid", default: "none" },
    outlineWidth: 2,
    textDecorationLine: "underline",
    textDecorationThickness: { ":hover": "2px", default: "1px" },
    textUnderlineOffset: 4,
    transitionDuration: {
      "@media (prefers-reduced-motion: reduce)": "0s",
      default: motion.durationFast,
    },
    transitionProperty: "text-decoration-thickness",
  },
  page: {
    backgroundColor: colors.chipBackground,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderStyle: "solid",
    borderWidth: layout.chipBorderWidth,
    color: colors.chipForeground,
    fontFamily: typography.fontBadge,
    fontSize: 13,
    overflowWrap: "anywhere",
    paddingBlock: 2,
    paddingInline: layout.space2,
  },
  separator: { display: "inline-flex", userSelect: "none" },
});

type Styled<Props> = Omit<Props, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

export type BreadcrumbProps = Styled<React.ComponentProps<"nav">>;

const Breadcrumb = ({ style, ...props }: BreadcrumbProps) => (
  <nav aria-label="Breadcrumb" data-slot="breadcrumb" {...stylex.props(style)} {...props} />
);

export type BreadcrumbListProps = Styled<React.ComponentProps<"ol">>;

const BreadcrumbList = ({ style, ...props }: BreadcrumbListProps) => (
  <ol data-slot="breadcrumb-list" {...stylex.props(styles.list, style)} {...props} />
);

export type BreadcrumbItemProps = Styled<React.ComponentProps<"li">>;

const BreadcrumbItem = ({ style, ...props }: BreadcrumbItemProps) => (
  <li data-slot="breadcrumb-item" {...stylex.props(styles.item, style)} {...props} />
);

export type BreadcrumbLinkProps = Styled<React.ComponentProps<"a">> & {
  /** A router link to render instead of `<a>`. */
  render?: useRender.RenderProp;
};

const BreadcrumbLink = ({ render, style, ...props }: BreadcrumbLinkProps) =>
  useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      { "data-slot": "breadcrumb-link", ...stylex.props(styles.link, style) } as object,
      props,
    ),
    render,
  });

export type BreadcrumbPageProps = Styled<React.ComponentProps<"span">>;

/** The current page: text, not a link. */
const BreadcrumbPage = ({ style, ...props }: BreadcrumbPageProps) => (
  <span
    aria-current="page"
    data-slot="breadcrumb-page"
    {...stylex.props(styles.page, style)}
    {...props}
  />
);

export type BreadcrumbSeparatorProps = Styled<React.ComponentProps<"li">>;

const BreadcrumbSeparator = ({ children = "/", style, ...props }: BreadcrumbSeparatorProps) => (
  <li
    aria-hidden="true"
    data-slot="breadcrumb-separator"
    role="presentation"
    {...stylex.props(styles.separator, style)}
    {...props}
  >
    {children}
  </li>
);

export {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
};

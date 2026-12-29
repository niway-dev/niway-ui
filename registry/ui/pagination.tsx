"use client";

/*
 * Derived from shadcn/ui (MIT, Copyright (c) 2023 shadcn) and
 * shadcn-labs/shadcn-cssinjs (MIT, Copyright (c) 2026 Shadcn Labs).
 * License texts: https://github.com/niway-dev/niway-ui/blob/main/NOTICE
 *
 * Page controls made of Button. They are buttons by default, for a list kept in
 * state; pass `render={<a href="?page=2" />}` when a page has its own address.
 */

import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type * as React from "react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { colors, layout, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  list: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    fontFamily: typography.fontSans,
    gap: layout.space2,
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  page: { fontVariantNumeric: "tabular-nums" },
  ellipsis: {
    color: colors.mutedForeground,
    display: "inline-flex",
    justifyContent: "center",
    minWidth: 24,
    userSelect: "none",
  },
});

type Styled<Props> = Omit<Props, "className" | "style"> & {
  /** Consumer overrides. StyleX styles, never a className string. */
  style?: StyleXStyles;
};

export type PaginationProps = Styled<React.ComponentProps<"nav">>;

const Pagination = ({ style, ...props }: PaginationProps) => (
  <nav aria-label="Pagination" data-slot="pagination" {...stylex.props(style)} {...props} />
);

export type PaginationContentProps = Styled<React.ComponentProps<"ul">>;

const PaginationContent = ({ style, ...props }: PaginationContentProps) => (
  <ul data-slot="pagination-content" {...stylex.props(styles.list, style)} {...props} />
);

export type PaginationItemProps = Styled<React.ComponentProps<"li">>;

const PaginationItem = ({ style, ...props }: PaginationItemProps) => (
  <li data-slot="pagination-item" {...stylex.props(style)} {...props} />
);

export type PaginationPageProps = Omit<ButtonProps, "variant"> & {
  /** The page being shown. */
  current?: boolean;
};

const PaginationPage = ({ current = false, style, ...props }: PaginationPageProps) => (
  <Button
    aria-current={current ? "page" : undefined}
    data-slot="pagination-page"
    size="icon-lg"
    style={[styles.page, style]}
    variant={current ? "default" : "outline"}
    {...props}
  />
);

export type PaginationPreviousProps = Omit<ButtonProps, "variant">;

const PaginationPrevious = (props: PaginationPreviousProps) => (
  <Button
    aria-label="Previous page"
    data-slot="pagination-previous"
    size="icon-lg"
    variant="outline"
    {...props}
  >
    {props.children ?? <ChevronLeftIcon size={18} aria-hidden="true" />}
  </Button>
);

export type PaginationNextProps = Omit<ButtonProps, "variant">;

const PaginationNext = (props: PaginationNextProps) => (
  <Button
    aria-label="Next page"
    data-slot="pagination-next"
    size="icon-lg"
    variant="outline"
    {...props}
  >
    {props.children ?? <ChevronRightIcon size={18} aria-hidden="true" />}
  </Button>
);

export type PaginationEllipsisProps = Styled<React.ComponentProps<"li">>;

/** The pages left out, as its own list item. */
const PaginationEllipsis = ({ style, ...props }: PaginationEllipsisProps) => (
  <li
    aria-hidden="true"
    data-slot="pagination-ellipsis"
    role="presentation"
    {...stylex.props(styles.ellipsis, style)}
    {...props}
  >
    …
  </li>
);

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPage,
  PaginationPrevious,
};

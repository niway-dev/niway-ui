/*
 * The page frame: header, navigation and main column. Rendered to static HTML
 * (no client directive), so it costs no JavaScript.
 */
import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { colors, layout, radius, typography } from "@/lib/tokens.stylex";
import { componentHref, guideHref, guides, themeHref, themes } from "./nav";
import { components, repositoryUrl } from "./registry";

const wide = "@media (min-width: 900px)";

const styles = stylex.create({
  skip: {
    backgroundColor: colors.background,
    color: colors.foreground,
    left: layout.space3,
    padding: layout.space2,
    position: "absolute",
    top: layout.space3,
    transform: { default: "translateY(-200%)", ":focus": "translateY(0)" },
    zIndex: 40,
  },
  header: {
    alignItems: "center",
    borderBottomColor: colors.border,
    borderBottomStyle: "solid",
    borderBottomWidth: layout.borderWidth,
    display: "flex",
    flexWrap: "wrap",
    gap: layout.space3,
    justifyContent: "space-between",
    paddingBlock: layout.space3,
    paddingInline: { default: layout.space4, [wide]: layout.space6 },
  },
  brand: {
    color: colors.foreground,
    fontSize: 16,
    fontWeight: 600,
    textDecorationLine: "none",
  },
  headerEnd: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: layout.space4,
  },
  headerLink: { color: colors.mutedForeground, fontSize: 13 },
  body: {
    display: "grid",
    gap: { default: layout.space4, [wide]: layout.space8 },
    gridTemplateColumns: { default: "minmax(0, 1fr)", [wide]: "200px minmax(0, 1fr)" },
    marginInline: "auto",
    maxWidth: 1040,
    paddingBlock: layout.space6,
    paddingInline: { default: layout.space4, [wide]: layout.space6 },
  },
  sidebar: { display: { default: "none", [wide]: "block" } },
  menu: {
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    display: { default: "block", [wide]: "none" },
    paddingBlock: layout.space2,
    paddingInline: layout.space3,
  },
  summary: { cursor: "pointer", fontSize: 14, fontWeight: 500, paddingBlock: layout.space1 },
  navGroup: { marginBlockEnd: layout.space5 },
  navTitle: {
    color: colors.foreground,
    fontSize: 13,
    fontWeight: 600,
    margin: 0,
    marginBlockEnd: layout.space2,
  },
  list: { listStyle: "none", margin: 0, padding: 0 },
  link: {
    borderRadius: radius.sm,
    color: { default: colors.mutedForeground, ":hover": colors.foreground },
    display: "block",
    fontSize: 13,
    lineHeight: "20px",
    paddingBlock: layout.space1,
    paddingInline: layout.space2,
    textDecorationLine: "none",
  },
  current: {
    backgroundColor: colors.accent,
    color: colors.accentForeground,
    fontWeight: 500,
  },
  main: { minWidth: 0, outline: "none" },
  bodyWide: { gridTemplateColumns: "minmax(0, 1fr)", maxWidth: 1440 },
  hiddenOnWide: { display: { [wide]: "none" } },
  footer: {
    color: colors.mutedForeground,
    fontFamily: typography.fontSans,
    fontSize: 12,
    paddingBlock: layout.space6,
    paddingInline: layout.space4,
    textAlign: "center",
  },
  footerLink: { color: colors.mutedForeground },
});

function NavGroup({
  title,
  links,
  path,
}: {
  title: string;
  links: Array<{ href: string; label: string }>;
  path: string;
}) {
  return (
    <div {...stylex.props(styles.navGroup)}>
      <p {...stylex.props(styles.navTitle)}>{title}</p>
      <ul {...stylex.props(styles.list)}>
        {links.map(({ href, label }) => (
          <li key={href}>
            <a
              href={href}
              aria-current={href === path ? "page" : undefined}
              {...stylex.props(styles.link, href === path && styles.current)}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NavLinks({ path }: { path: string }) {
  return (
    <>
      <NavGroup
        title="Guides"
        path={path}
        links={guides.map((guide) => ({ href: guideHref(guide.id), label: guide.title }))}
      />
      <NavGroup
        title="Themes"
        path={path}
        links={themes.map((theme) => ({ href: themeHref(theme.id), label: theme.name }))}
      />
      <NavGroup
        title="Components"
        path={path}
        links={components.map((item) => ({ href: componentHref(item.name), label: item.title }))}
      />
    </>
  );
}

export function Shell({
  path,
  themeSwitch,
  styleSwitch,
  wide: fullWidth = false,
  children,
}: {
  path: string;
  wide?: boolean;
  themeSwitch?: ReactNode;
  styleSwitch?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <>
      <a href="#content" {...stylex.props(styles.skip)}>
        Skip to content
      </a>
      <header {...stylex.props(styles.header)}>
        <a href="/" {...stylex.props(styles.brand)}>
          niway-ui
        </a>
        <div {...stylex.props(styles.headerEnd)}>
          <a href={guideHref("installation")} {...stylex.props(styles.headerLink)}>
            Docs
          </a>
          <a href="/components/" {...stylex.props(styles.headerLink)}>
            Components
          </a>
          <a href="/explore/" {...stylex.props(styles.headerLink)}>
            Explore
          </a>
          <a href={repositoryUrl} {...stylex.props(styles.headerLink)}>
            GitHub
          </a>
          {themeSwitch}
          {styleSwitch}
        </div>
      </header>
      <div {...stylex.props(styles.body, fullWidth && styles.bodyWide)}>
        {/* One of the two navigations is display:none at any width, so only one is exposed. */}
        <details {...stylex.props(styles.menu)}>
          <summary {...stylex.props(styles.summary)}>Menu</summary>
          <nav aria-label="Documentation">
            <NavLinks path={path} />
          </nav>
        </details>
        {!fullWidth && (
          <nav aria-label="Documentation" {...stylex.props(styles.sidebar)}>
            <NavLinks path={path} />
          </nav>
        )}
        <main id="content" tabIndex={-1} {...stylex.props(styles.main)}>
          {children}
        </main>
      </div>
      <footer {...stylex.props(styles.footer)}>
        MIT licensed. Portions derive from shadcn/ui, shadcn-labs/shadcn-cssinjs and
        neobrutalism.dev; see{" "}
        <a href={`${repositoryUrl}/blob/main/NOTICE`} {...stylex.props(styles.footerLink)}>
          NOTICE
        </a>
        .
      </footer>
    </>
  );
}

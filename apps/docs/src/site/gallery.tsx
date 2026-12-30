/*
 * The home page mosaic: every component in one card, running the same demo as
 * its own page, so a theme is seen on all of them at once.
 */
import * as stylex from "@stylexjs/stylex";
import type { ComponentType } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { colors, layout } from "@/lib/tokens.stylex";
import { componentHref } from "./nav";
import { components } from "./registry";

const demos = import.meta.glob<ComponentType>("../demos/*.tsx", {
  import: "default",
  eager: true,
});

/*
 * The order fills the columns with a mix of tall and short cards. A component
 * missing here still shows, at the end.
 */
const order = [
  "button",
  "field",
  "badge",
  "select",
  "drawer-select",
  "switch",
  "checkbox",
  "radio-group",
  "slider",
  "input",
  "input-group",
  "kbd",
  "chart",
  "progress",
  "tabs",
  "breadcrumb",
  "steps",
  "pagination",
  "avatar",
  "alert",
  "dropdown-menu",
  "dialog",
  "combobox",
  "table",
  "accordion",
  "popover",
  "tooltip",
  "textarea",
  "card",
  "toast",
  "empty",
  "skeleton",
  "spinner",
  "alert-dialog",
  "sheet",
  "drawer",
  "label",
  "separator",
];
const place = (name: string) => (order.indexOf(name) + 1 || order.length + 1) - 1;
const cards = components.toSorted((a, b) => place(a.name) - place(b.name));

const styles = stylex.create({
  columns: { columnGap: layout.space5, columnWidth: 340 },
  item: {
    breakInside: "avoid",
    // Room for a hard shadow, which a column would otherwise cut.
    paddingBottom: layout.space5,
    paddingInlineEnd: layout.space2,
  },
  content: { minWidth: 0, overflowX: "auto", paddingBlock: layout.space1 },
  link: { color: colors.foreground, textDecorationLine: "none" },
});

export default function Gallery() {
  return (
    <div data-gallery="" {...stylex.props(styles.columns)}>
      {cards.map((item) => {
        const Demo = demos[`../demos/${item.name}.tsx`];
        return (
          <div key={item.name} data-component={item.name} {...stylex.props(styles.item)}>
            <Card>
              <CardHeader>
                <CardTitle>
                  <a href={componentHref(item.name)} {...stylex.props(styles.link)}>
                    {item.title}
                  </a>
                </CardTitle>
              </CardHeader>
              <CardContent style={styles.content}>{Demo && <Demo />}</CardContent>
            </Card>
          </div>
        );
      })}
    </div>
  );
}

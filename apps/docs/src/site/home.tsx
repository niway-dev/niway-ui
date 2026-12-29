/* The component index, built from registry.json. */
import * as stylex from "@stylexjs/stylex";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { colors, layout } from "@/lib/tokens.stylex";
import { componentHref } from "./nav";
import { components } from "./registry";

const styles = stylex.create({
  grid: {
    display: "grid",
    gap: layout.space3,
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  item: { display: "flex" },
  card: { width: "100%" },
  heading: { font: "inherit", margin: 0 },
  link: { color: colors.foreground },
});

export function ComponentIndex({ heading: Heading = "h3" }: { heading?: "h2" | "h3" }) {
  return (
    <ul {...stylex.props(styles.grid)}>
      {components.map((item) => (
        <li key={item.name} {...stylex.props(styles.item)}>
          <Card style={styles.card}>
            <CardHeader>
              <CardTitle>
                <Heading {...stylex.props(styles.heading)}>
                  <a href={componentHref(item.name)} {...stylex.props(styles.link)}>
                    {item.title}
                  </a>
                </Heading>
              </CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  );
}

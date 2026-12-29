import * as stylex from "@stylexjs/stylex";

import { Badge } from "@/components/ui/badge";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space2 },
});

export default function BadgeDemo() {
  return (
    <div {...stylex.props(styles.row)}>
      <Badge>Published</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="destructive">Failed</Badge>
      <Badge variant="outline">v0.1.0</Badge>
      <Badge variant="ghost">Archived</Badge>
      <Badge variant="link" render={<a href="/components/badge/#props">See props</a>} />
    </div>
  );
}

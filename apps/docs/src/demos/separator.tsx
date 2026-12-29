import * as stylex from "@stylexjs/stylex";

import { Separator } from "@/components/ui/separator";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space3, maxWidth: 320 },
  row: { alignItems: "center", display: "flex", gap: layout.space3, height: 24 },
  text: { margin: 0 },
});

export default function SeparatorDemo() {
  return (
    <div {...stylex.props(styles.stack)}>
      <p {...stylex.props(styles.text)}>Project settings</p>
      <Separator />
      <div {...stylex.props(styles.row)}>
        <span>Profile</span>
        <Separator orientation="vertical" />
        <span>Members</span>
        <Separator orientation="vertical" />
        <span>Billing</span>
      </div>
    </div>
  );
}

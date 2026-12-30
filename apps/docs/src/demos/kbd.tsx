import * as stylex from "@stylexjs/stylex";

import { Kbd } from "@/components/ui/kbd";
import { colors, layout, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  list: {
    color: colors.foreground,
    display: "flex",
    flexDirection: "column",
    fontFamily: typography.fontSans,
    fontSize: typography.sizeControl,
    gap: layout.space3,
    lineHeight: "20px",
    listStyle: "none",
    margin: 0,
    maxWidth: 320,
    padding: 0,
  },
  row: {
    alignItems: "center",
    display: "flex",
    gap: layout.space4,
    justifyContent: "space-between",
  },
  keys: { display: "flex", gap: layout.space1 },
});

const shortcuts = [
  { action: "Open the command menu", keys: ["⌘", "K"] },
  { action: "Save the draft", keys: ["Ctrl", "S"] },
  { action: "Close a dialog", keys: ["Esc"] },
];

export default function KbdDemo() {
  return (
    <ul {...stylex.props(styles.list)}>
      {shortcuts.map((shortcut) => (
        <li key={shortcut.action} {...stylex.props(styles.row)}>
          {shortcut.action}
          <span {...stylex.props(styles.keys)}>
            {shortcut.keys.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

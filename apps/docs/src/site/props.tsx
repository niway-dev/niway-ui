/* Prop reference as a definition list: it wraps on a phone, where a table would scroll. */
import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { colors, layout, typography } from "@/lib/tokens.stylex";

const styles = stylex.create({
  part: { marginBlockEnd: layout.space6 },
  title: { fontSize: 15, fontWeight: 600, margin: 0, marginBlockEnd: layout.space1 },
  note: { color: colors.mutedForeground, fontSize: 13, lineHeight: "20px", margin: 0 },
  list: { margin: 0 },
  row: {
    borderBottomColor: colors.dividerColor,
    borderBottomStyle: "solid",
    borderBottomWidth: layout.dividerWidth,
    paddingBlock: layout.space3,
  },
  term: { display: "flex", flexWrap: "wrap", gap: layout.space2 },
  code: { fontFamily: typography.fontMono, fontSize: 12, overflowWrap: "anywhere" },
  name: { fontWeight: 600 },
  type: { color: colors.mutedForeground },
  description: { fontSize: 13, lineHeight: "20px", margin: 0, marginBlockStart: layout.space1 },
});

export interface PropRow {
  name: string;
  type: string;
  defaultValue?: string;
  description: ReactNode;
}

export function Props({ part, extend, rows }: { part: string; extend?: string; rows?: PropRow[] }) {
  return (
    <section {...stylex.props(styles.part)}>
      <h3 {...stylex.props(styles.title)}>{part}</h3>
      {extend && <p {...stylex.props(styles.note)}>{extend}</p>}
      {rows && (
        <dl {...stylex.props(styles.list)}>
          {rows.map((row) => (
            <div key={row.name} {...stylex.props(styles.row)}>
              <dt {...stylex.props(styles.term)}>
                <code {...stylex.props(styles.code, styles.name)}>{row.name}</code>
                <code {...stylex.props(styles.code, styles.type)}>{row.type}</code>
                {row.defaultValue !== undefined && (
                  <span {...stylex.props(styles.note)}>
                    default <code {...stylex.props(styles.code)}>{row.defaultValue}</code>
                  </span>
                )}
              </dt>
              <dd {...stylex.props(styles.description)}>{row.description}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

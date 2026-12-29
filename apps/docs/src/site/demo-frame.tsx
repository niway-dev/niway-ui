import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";

import { colors, layout, radius } from "@/lib/tokens.stylex";

const styles = stylex.create({
  frame: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderStyle: "solid",
    borderWidth: layout.borderWidth,
    marginBlock: layout.space4,
    minWidth: 0,
    padding: { default: layout.space4, "@media (min-width: 640px)": layout.space6 },
  },
});

export function DemoFrame({ children }: { children?: ReactNode }) {
  return (
    <div data-demo="" {...stylex.props(styles.frame)}>
      {children}
    </div>
  );
}

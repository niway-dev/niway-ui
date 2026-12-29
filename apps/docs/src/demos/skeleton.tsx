import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: {
    alignItems: "flex-start",
    display: "flex",
    flexDirection: "column",
    gap: layout.space4,
  },
  profile: { display: "flex", gap: layout.space3, maxWidth: 320, width: "100%" },
  avatar: { borderRadius: 9999, flexShrink: 0, height: 40, width: 40 },
  lines: { display: "flex", flex: 1, flexDirection: "column", gap: layout.space2 },
  short: { width: "60%" },
  text: { margin: 0 },
  visuallyHidden: {
    clipPath: "inset(50%)",
    height: 1,
    overflow: "hidden",
    position: "absolute",
    whiteSpace: "nowrap",
    width: 1,
  },
});

export default function SkeletonDemo() {
  const [loading, setLoading] = useState(true);

  return (
    <div {...stylex.props(styles.stack)}>
      {/* The placeholders are hidden from assistive tech, so say it in text. */}
      <div role="status" {...stylex.props(styles.profile)}>
        {loading ? (
          <>
            <span {...stylex.props(styles.visuallyHidden)}>Loading</span>
            <Skeleton style={styles.avatar} />
            <div {...stylex.props(styles.lines)}>
              <Skeleton />
              <Skeleton style={styles.short} />
            </div>
          </>
        ) : (
          <p {...stylex.props(styles.text)}>Grace Hopper · Maintainer</p>
        )}
      </div>
      <Button variant="outline" onClick={() => setLoading(!loading)}>
        {loading ? "Show content" : "Show skeleton"}
      </Button>
    </div>
  );
}

import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: {
    alignItems: "flex-start",
    display: "flex",
    flexDirection: "column",
    gap: layout.space5,
  },
});

export default function ProgressDemo() {
  const [value, setValue] = useState(60);

  return (
    <div {...stylex.props(styles.stack)}>
      <Progress value={value}>
        <ProgressLabel>Uploading report</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress value={null} aria-label="Connecting" />
      <Button
        size="sm"
        variant="outline"
        onClick={() => setValue((current) => (current >= 100 ? 0 : current + 20))}
      >
        {value >= 100 ? "Start over" : "Advance"}
      </Button>
    </div>
  );
}

import * as stylex from "@stylexjs/stylex";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space3 },
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space2 },
  status: { margin: 0 },
});

export default function ButtonDemo() {
  const [clicks, setClicks] = useState(0);

  return (
    <div {...stylex.props(styles.stack)}>
      <div {...stylex.props(styles.row)}>
        <Button onClick={() => setClicks((count) => count + 1)}>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </div>
      <div {...stylex.props(styles.row)}>
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" variant="outline" aria-label="Add item">
          <PlusIcon size={16} aria-hidden="true" />
        </Button>
      </div>
      <div {...stylex.props(styles.row)}>
        <Button disabled>Disabled</Button>
        <Button variant="outline" render={<a href="/components/button/#props">Jump to props</a>} />
      </div>
      <p role="status" {...stylex.props(styles.status)}>
        Default button clicked {clicks} times
      </p>
    </div>
  );
}

import * as stylex from "@stylexjs/stylex";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space4, maxWidth: 320 },
  field: { display: "flex", flexDirection: "column", gap: layout.space1 },
});

export default function LabelDemo() {
  return (
    <div {...stylex.props(styles.stack)}>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="city">City</Label>
        <Input id="city" />
      </div>
      {/* A label can also wrap its control; clicking the text toggles it. */}
      <Label>
        <Checkbox />
        Remember this device
      </Label>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="region" data-disabled="">
          Region
        </Label>
        <Input id="region" disabled />
      </div>
    </div>
  );
}

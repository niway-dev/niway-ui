import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space3 },
  status: { margin: 0 },
});

const sides = ["right", "left", "top", "bottom"] as const;

export default function SheetDemo() {
  const [onlyMine, setOnlyMine] = useState(false);

  return (
    <div {...stylex.props(styles.row)}>
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger render={<Button variant="outline">{`Filters from ${side}`}</Button>} />
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Applied as you change them.</SheetDescription>
            </SheetHeader>
            <Field orientation="horizontal">
              <Switch checked={onlyMine} onCheckedChange={setOnlyMine} />
              <FieldLabel>Only my issues</FieldLabel>
            </Field>
            <SheetFooter>
              <SheetClose render={<Button>Done</Button>} />
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
      <p role="status" {...stylex.props(styles.status)}>
        Showing {onlyMine ? "your" : "all"} issues
      </p>
    </div>
  );
}

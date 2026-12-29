import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space3 },
  status: { margin: 0 },
});

export default function DrawerDemo() {
  const [muted, setMuted] = useState(false);

  return (
    <div {...stylex.props(styles.row)}>
      <Drawer>
        <DrawerTrigger render={<Button variant="outline">Notifications</Button>} />
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Notifications</DrawerTitle>
            <DrawerDescription>Drag it down, or press Done, to close it.</DrawerDescription>
          </DrawerHeader>
          <Field orientation="horizontal">
            <Switch checked={muted} onCheckedChange={setMuted} />
            <FieldLabel>Mute this project</FieldLabel>
          </Field>
          <DrawerFooter>
            <DrawerClose render={<Button>Done</Button>} />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <p role="status" {...stylex.props(styles.status)}>
        Notifications are {muted ? "muted" : "on"}
      </p>
    </div>
  );
}

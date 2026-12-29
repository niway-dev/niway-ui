/* The components a theme changes most, with the switch that applies it. */
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { layout } from "@/lib/tokens.stylex";
import StyleSwitch from "./style-switch";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space4 },
  card: { maxWidth: 360 },
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space3 },
  heading: { font: "inherit", margin: 0 },
});

export default function NeobrutalismShowcase() {
  const [saved, setSaved] = useState(0);

  return (
    <div {...stylex.props(styles.stack)}>
      <StyleSwitch label="Try it on this site" />
      <Card style={styles.card}>
        <CardHeader>
          <CardTitle>
            <h2 {...stylex.props(styles.heading)}>Project settings</h2>
          </CardTitle>
          <CardDescription>Saved {saved} times.</CardDescription>
        </CardHeader>
        <CardContent style={styles.stack}>
          <Input aria-label="Project name" defaultValue="niway" />
          <Label>
            <Checkbox defaultChecked />
            Email me a weekly report
          </Label>
          <Label>
            <Switch defaultChecked />
            Public project
          </Label>
          <div {...stylex.props(styles.row)}>
            <Badge>Active</Badge>
            <Badge variant="secondary">Draft</Badge>
            <Badge variant="destructive">Failed</Badge>
            <Badge variant="outline">v0.1.0</Badge>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={() => setSaved(saved + 1)}>Save</Button>
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>Delete</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete this project?</DialogTitle>
                <DialogDescription>Its history goes with it.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
                <DialogClose render={<Button variant="destructive" />}>Delete</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardFooter>
      </Card>
    </div>
  );
}

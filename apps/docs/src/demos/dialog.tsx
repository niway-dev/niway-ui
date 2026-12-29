import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/ui/button";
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
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space3 },
  form: { display: "grid", gap: layout.space4 },
  status: { margin: 0 },
});

export default function DialogDemo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Ada");

  return (
    <div {...stylex.props(styles.row)}>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline">Edit profile</Button>} />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Changes apply when you save.</DialogDescription>
          </DialogHeader>
          <form
            {...stylex.props(styles.form)}
            onSubmit={(event) => {
              event.preventDefault();
              setName(String(new FormData(event.currentTarget).get("name")));
              setOpen(false);
            }}
          >
            <Field>
              <FieldLabel>Display name</FieldLabel>
              <Input name="name" defaultValue={name} />
            </Field>
            <DialogFooter>
              <DialogClose render={<Button variant="outline">Cancel</Button>} />
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <p role="status" {...stylex.props(styles.status)}>
        Display name: {name}
      </p>
    </div>
  );
}

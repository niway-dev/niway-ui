import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space3 },
  form: { display: "grid", gap: layout.space3 },
  status: { margin: 0 },
});

export default function PopoverDemo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Roadmap");

  return (
    <div {...stylex.props(styles.row)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline">Rename view</Button>} />
        <PopoverContent align="start">
          <PopoverHeader>
            <PopoverTitle>Rename view</PopoverTitle>
            <PopoverDescription>Only you see this name.</PopoverDescription>
          </PopoverHeader>
          <form
            {...stylex.props(styles.form)}
            onSubmit={(event) => {
              event.preventDefault();
              setName(String(new FormData(event.currentTarget).get("name")));
              setOpen(false);
            }}
          >
            <Field>
              <FieldLabel>View name</FieldLabel>
              <Input name="name" defaultValue={name} />
            </Field>
            <Button type="submit" size="sm">
              Save
            </Button>
          </form>
        </PopoverContent>
      </Popover>
      <p role="status" {...stylex.props(styles.status)}>
        View: {name}
      </p>
    </div>
  );
}

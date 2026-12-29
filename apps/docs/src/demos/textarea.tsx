import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space4, maxWidth: 360 },
});

const limit = 120;

export default function TextareaDemo() {
  const [note, setNote] = useState("");

  return (
    <div {...stylex.props(styles.stack)}>
      <Field invalid={note.length > limit}>
        <FieldLabel>Release note</FieldLabel>
        <Textarea
          placeholder="What changed?"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        <FieldDescription>
          {note.length} of {limit} characters
        </FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Archived note</FieldLabel>
        <Textarea defaultValue="This release is closed." />
      </Field>
    </div>
  );
}

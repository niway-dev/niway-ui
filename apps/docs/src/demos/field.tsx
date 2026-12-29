import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const styles = stylex.create({
  form: { maxWidth: 360 },
  set: { borderStyle: "none", margin: 0, padding: 0 },
  status: { margin: 0 },
});

export default function FieldDemo() {
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState("");

  return (
    <form
      noValidate
      {...stylex.props(styles.form)}
      onSubmit={(event) => {
        event.preventDefault();
        const name = String(new FormData(event.currentTarget).get("workspace") ?? "").trim();
        setErrors(name ? [] : ["Enter a workspace name."]);
        setSaved(name);
      }}
    >
      <FieldSet style={styles.set}>
        <FieldLegend>Create a workspace</FieldLegend>
        <FieldGroup>
          <Field invalid={errors.length > 0}>
            <FieldLabel>Workspace name</FieldLabel>
            <Input name="workspace" />
            <FieldDescription>Shown to everyone you invite.</FieldDescription>
            <FieldError errors={errors} />
          </Field>
          <Field orientation="horizontal">
            <Checkbox name="updates" />
            <FieldLabel>Send me product updates</FieldLabel>
          </Field>
          <Button type="submit">Create</Button>
          <p role="status" {...stylex.props(styles.status)}>
            {saved ? `Created “${saved}”.` : ""}
          </p>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}

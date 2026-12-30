import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Field, FieldDescription, FieldItem, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space4, maxWidth: 320 },
  status: { margin: 0 },
});

const places = [
  { value: "local", label: "Local only" },
  { value: "github", label: "GitHub Actions" },
  { value: "both", label: "Both" },
];

export default function RadioGroupDemo() {
  const [place, setPlace] = useState("local");

  return (
    <div {...stylex.props(styles.stack)}>
      <Field>
        <FieldLabel>Where reviews run</FieldLabel>
        <RadioGroup value={place} onValueChange={setPlace}>
          {places.map((option) => (
            <FieldItem key={option.value}>
              <FieldLabel>
                <RadioGroupItem value={option.value} />
                {option.label}
              </FieldLabel>
            </FieldItem>
          ))}
          <FieldItem disabled>
            <FieldLabel data-disabled="">
              <RadioGroupItem value="self-hosted" />
              Self-hosted runner
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
        <FieldDescription>Self-hosted runners are not set up yet.</FieldDescription>
      </Field>
      <p role="status" {...stylex.props(styles.status)}>
        Reviews run: {places.find((option) => option.value === place)?.label}
      </p>
    </div>
  );
}

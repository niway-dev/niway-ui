import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space4, maxWidth: 320 },
  status: { margin: 0 },
});

export default function SwitchDemo() {
  const [wifi, setWifi] = useState(true);

  return (
    <div {...stylex.props(styles.stack)}>
      <Field orientation="horizontal">
        <Switch checked={wifi} onCheckedChange={setWifi} />
        <FieldLabel>Wi-Fi</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <Switch size="sm" />
        <FieldLabel>Compact size</FieldLabel>
      </Field>
      <Field orientation="horizontal" invalid>
        <Switch />
        <FieldLabel>Accept the terms (required)</FieldLabel>
      </Field>
      <Field orientation="horizontal" disabled>
        <Switch disabled defaultChecked />
        <FieldLabel>Security alerts are always on</FieldLabel>
      </Field>
      <p role="status" {...stylex.props(styles.status)}>
        Wi-Fi is {wifi ? "on" : "off"}
      </p>
    </div>
  );
}

import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { colors, layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space4, maxWidth: 320 },
  field: { display: "flex", flexDirection: "column", gap: layout.space1 },
  error: { color: colors.destructive, fontSize: 12, margin: 0 },
  hint: { color: colors.mutedForeground, fontSize: 12, margin: 0 },
});

export default function InputDemo() {
  const [name, setName] = useState("");

  return (
    <div {...stylex.props(styles.stack)}>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          placeholder="Ada Lovelace"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <p {...stylex.props(styles.hint)}>Hello, {name || "stranger"}.</p>
      </div>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          defaultValue="ada@"
          aria-invalid="true"
          aria-describedby="email-error"
        />
        <p id="email-error" {...stylex.props(styles.error)}>
          Enter a complete email address.
        </p>
      </div>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="plan">Plan (read-only)</Label>
        <Input id="plan" readOnly value="Free" />
      </div>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="referral">Referral code (disabled)</Label>
        <Input id="referral" disabled />
      </div>
    </div>
  );
}

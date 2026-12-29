import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { DrawerSelect } from "@/components/ui/drawer-select";
import { Label } from "@/components/ui/label";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space5, maxWidth: 320 },
  field: { display: "flex", flexDirection: "column", gap: layout.space2 },
  status: { margin: 0 },
});

const plans = [
  { value: "free", label: "Free", description: "One project and 100 checks a month." },
  { value: "team", label: "Team", description: "Unlimited projects, shared alerts." },
  { value: "business", label: "Business", description: "Audit log, SSO and a support contact." },
  { value: "legacy", label: "Legacy", description: "Closed to new workspaces.", disabled: true },
];
const regions = [
  { value: "scl", label: "Santiago" },
  { value: "gru", label: "São Paulo" },
  { value: "iad", label: "Virginia" },
];

export default function DrawerSelectDemo() {
  const [plan, setPlan] = useState("team");

  return (
    <div {...stylex.props(styles.stack)}>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="workspace-plan">Plan</Label>
        <DrawerSelect
          id="workspace-plan"
          items={plans}
          value={plan}
          onValueChange={setPlan}
          title="Choose a plan"
          description="You can change it at any time."
          mode="drawer"
        />
      </div>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="deploy-region">Region (drawer only on a phone)</Label>
        <DrawerSelect id="deploy-region" items={regions} title="Choose a region" />
      </div>
      <p role="status" {...stylex.props(styles.status)}>
        Plan: {plan}
      </p>
    </div>
  );
}

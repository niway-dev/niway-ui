import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Step, Steps } from "@/components/ui/steps";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space5 },
  row: { display: "flex", gap: layout.space3 },
});

export default function StepsDemo() {
  const [step, setStep] = useState(2);

  return (
    <div {...stylex.props(styles.stack)}>
      <Steps value={step} aria-label="Create a workspace">
        <Step>Account</Step>
        <Step>Repository</Step>
        <Step>Alerts</Step>
      </Steps>
      <Steps value={step} orientation="vertical" aria-label="Create a workspace, vertical">
        <Step>Account</Step>
        <Step>Repository</Step>
        <Step>Alerts</Step>
      </Steps>
      <div {...stylex.props(styles.row)}>
        <Button
          size="sm"
          variant="outline"
          disabled={step === 1}
          onClick={() => setStep((current) => current - 1)}
        >
          Back
        </Button>
        <Button size="sm" disabled={step > 3} onClick={() => setStep((current) => current + 1)}>
          {step >= 3 ? "Finish" : "Continue"}
        </Button>
      </div>
    </div>
  );
}

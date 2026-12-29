import * as stylex from "@stylexjs/stylex";
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import { useState } from "react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space3 },
});

export default function AlertDemo() {
  const [retries, setRetries] = useState(0);

  return (
    <div {...stylex.props(styles.stack)}>
      {/* Static text is a note; keep role="alert" for what appears after a user action. */}
      <Alert variant="info" role="note">
        <InfoIcon size={16} aria-hidden="true" />
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>The service is read-only on Sunday from 02:00 to 03:00.</AlertDescription>
      </Alert>
      <Alert variant="success" role="note">
        <CircleCheckIcon size={16} aria-hidden="true" />
        <AlertTitle>Backup finished</AlertTitle>
        <AlertDescription>A copy of every project was saved at 03:12.</AlertDescription>
      </Alert>
      <Alert variant="warning" role="note">
        <TriangleAlertIcon size={16} aria-hidden="true" />
        <AlertTitle>One region is slow</AlertTitle>
        <AlertDescription>
          Checks from Virginia take three times longer than usual.
        </AlertDescription>
      </Alert>
      <Alert variant="destructive" role="note">
        <CircleAlertIcon size={16} aria-hidden="true" />
        <AlertTitle>The last deploy failed</AlertTitle>
        <AlertDescription>The build step ran out of memory.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={() => setRetries((count) => count + 1)}>
            Retry
          </Button>
        </AlertAction>
      </Alert>
      {retries > 0 && (
        <Alert>
          <AlertDescription>Retry {retries} queued.</AlertDescription>
        </Alert>
      )}
    </div>
  );
}

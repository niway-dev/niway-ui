import * as stylex from "@stylexjs/stylex";

import { Button } from "@/components/ui/button";
import { Toaster, toast } from "@/components/ui/toast";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { display: "flex", flexWrap: "wrap", gap: layout.space2 },
});

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

export default function ToastDemo() {
  return (
    <div {...stylex.props(styles.row)}>
      {/* Render one <Toaster /> at the root of your app. */}
      <Toaster richColors />
      <Button variant="outline" onClick={() => toast.success("Changes saved")}>
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("Could not save", {
            description: "The connection dropped.",
            duration: Infinity,
            action: { label: "Retry", onClick: () => toast.success("Changes saved") },
          })
        }
      >
        Error with action
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          void toast.promise(wait(), {
            loading: "Publishing…",
            success: "Published",
            error: "Publishing failed",
          })
        }
      >
        Promise
      </Button>
    </div>
  );
}

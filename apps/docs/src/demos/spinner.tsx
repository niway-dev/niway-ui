import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space4 },
});

export default function SpinnerDemo() {
  const [saving, setSaving] = useState(false);

  return (
    <div {...stylex.props(styles.row)}>
      {/* On its own: announced as "Loading". */}
      <Spinner />
      <Spinner size={24} label="Loading projects" />
      {/* Next to text that already says it: decorative. */}
      <Button variant="outline" aria-busy={saving} onClick={() => setSaving(!saving)}>
        {saving && <Spinner label="" />}
        {saving ? "Saving… (click to stop)" : "Save"}
      </Button>
    </div>
  );
}

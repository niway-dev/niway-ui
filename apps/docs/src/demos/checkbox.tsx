import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: {
    alignItems: "flex-start",
    display: "flex",
    flexDirection: "column",
    gap: layout.space3,
  },
  nested: {
    alignItems: "flex-start",
    display: "flex",
    flexDirection: "column",
    gap: layout.space3,
    paddingInlineStart: layout.space6,
  },
});

const channels = ["Email", "Push", "SMS"];

export default function CheckboxDemo() {
  const [selected, setSelected] = useState<string[]>(["Email"]);
  const all = selected.length === channels.length;

  return (
    <div {...stylex.props(styles.stack)}>
      <Label>
        <Checkbox
          checked={all}
          indeterminate={!all && selected.length > 0}
          onCheckedChange={(checked) => setSelected(checked ? channels : [])}
        />
        All notifications
      </Label>
      <div {...stylex.props(styles.nested)}>
        {channels.map((channel) => (
          <Label key={channel}>
            <Checkbox
              checked={selected.includes(channel)}
              onCheckedChange={(checked) =>
                setSelected((current) =>
                  checked ? [...current, channel] : current.filter((item) => item !== channel),
                )
              }
            />
            {channel}
          </Label>
        ))}
      </div>
      <Label>
        <Checkbox aria-invalid="true" />
        Accept the terms (required)
      </Label>
      <Label data-disabled="">
        <Checkbox disabled defaultChecked />
        Security alerts are always on
      </Label>
    </div>
  );
}

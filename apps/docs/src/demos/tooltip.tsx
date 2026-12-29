import * as stylex from "@stylexjs/stylex";
import { BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: layout.space2 },
  status: { margin: 0, marginInlineStart: layout.space2 },
});

const marks = [
  { name: "Bold", keys: "Ctrl+B", Icon: BoldIcon },
  { name: "Italic", keys: "Ctrl+I", Icon: ItalicIcon },
  { name: "Underline", keys: "Ctrl+U", Icon: UnderlineIcon },
];

export default function TooltipDemo() {
  const [active, setActive] = useState<string[]>([]);

  return (
    <TooltipProvider>
      <div {...stylex.props(styles.row)}>
        {marks.map(({ name, keys, Icon }) => (
          <Tooltip key={name}>
            <TooltipTrigger
              render={
                <Button
                  size="icon"
                  variant={active.includes(name) ? "secondary" : "outline"}
                  aria-label={name}
                  aria-pressed={active.includes(name)}
                  onClick={() =>
                    setActive((current) =>
                      current.includes(name)
                        ? current.filter((mark) => mark !== name)
                        : [...current, name],
                    )
                  }
                >
                  <Icon size={16} aria-hidden="true" />
                </Button>
              }
            />
            <TooltipContent>
              {name} ({keys})
            </TooltipContent>
          </Tooltip>
        ))}
        <p role="status" {...stylex.props(styles.status)}>
          Active: {active.join(", ") || "none"}
        </p>
      </div>
    </TooltipProvider>
  );
}

import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space2, maxWidth: 240 },
  status: { margin: 0 },
});

const frameworks = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Svelte", value: "svelte" },
  { label: "Angular (unavailable)", value: "angular", disabled: true },
];
const runtimes = [
  { label: "Node", value: "node" },
  { label: "Bun", value: "bun" },
];

export default function SelectDemo() {
  const [value, setValue] = useState<string | null>("react");

  return (
    <div {...stylex.props(styles.stack)}>
      <span id="stack-label">Stack</span>
      <Select items={[...frameworks, ...runtimes]} value={value} onValueChange={setValue}>
        <SelectTrigger aria-labelledby="stack-label">
          <SelectValue placeholder="Choose one" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Frameworks</SelectLabel>
            {frameworks.map((item) => (
              <SelectItem key={item.value} value={item.value} disabled={item.disabled}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Runtimes</SelectLabel>
            {runtimes.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <p role="status" {...stylex.props(styles.status)}>
        Selected: {value}
      </p>
    </div>
  );
}

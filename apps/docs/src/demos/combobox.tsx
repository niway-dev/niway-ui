import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Field, FieldLabel } from "@/components/ui/field";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space4, maxWidth: 320 },
  status: { margin: 0 },
});

const countries = ["Argentina", "Brazil", "Chile", "Colombia", "Mexico", "Peru", "Uruguay"];
const labels = ["bug", "docs", "feature", "question"];

export default function ComboboxDemo() {
  const [country, setCountry] = useState<string | null>(null);
  const chips = useComboboxAnchor();

  return (
    <div {...stylex.props(styles.stack)}>
      <Field>
        <FieldLabel>Country</FieldLabel>
        <Combobox items={countries} value={country} onValueChange={setCountry}>
          <ComboboxInput placeholder="Search countries" showClear />
          <ComboboxContent>
            <ComboboxEmpty>No country found.</ComboboxEmpty>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field>
        <FieldLabel>Labels</FieldLabel>
        <Combobox items={labels} multiple defaultValue={["bug"]}>
          <ComboboxChips ref={chips}>
            <ComboboxValue>
              {(selected: string[]) =>
                selected.map((label) => (
                  <ComboboxChip key={label} removeLabel={`Remove ${label}`}>
                    {label}
                  </ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxChipsInput />
          </ComboboxChips>
          <ComboboxContent anchor={chips}>
            <ComboboxEmpty>No label found.</ComboboxEmpty>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Field>
      <p role="status" {...stylex.props(styles.status)}>
        Country: {country ?? "none"}
      </p>
    </div>
  );
}

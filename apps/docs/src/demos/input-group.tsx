import * as stylex from "@stylexjs/stylex";
import { SearchIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { layout } from "@/lib/tokens.stylex";

const styles = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: layout.space5, maxWidth: 320 },
});

export default function InputGroupDemo() {
  const [budget, setBudget] = useState("6.00");
  const [filter, setFilter] = useState("feat/");
  const filterInput = useRef<HTMLInputElement>(null);
  const invalid = !/^\d+(\.\d{1,2})?$/.test(budget);

  return (
    <div {...stylex.props(styles.stack)}>
      <Field invalid={invalid}>
        <FieldLabel>Per-PR budget</FieldLabel>
        <InputGroup>
          <InputGroupAddon variant="cell" id="input-group-currency">
            $
          </InputGroupAddon>
          <InputGroupInput
            aria-describedby="input-group-currency"
            inputMode="decimal"
            value={budget}
            onValueChange={setBudget}
          />
        </InputGroup>
        <FieldDescription>Shared by every automatic run on one pull request.</FieldDescription>
        {invalid ? <FieldError>Enter an amount such as 6.00.</FieldError> : null}
      </Field>
      <Field>
        <FieldLabel>Search the docs</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon size={18} aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput type="search" placeholder="detective mode, telemetry…" />
          <InputGroupAddon align="inline-end">
            <Kbd>⌘K</Kbd>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field>
        <FieldLabel>Filter branches</FieldLabel>
        <InputGroup>
          <InputGroupInput ref={filterInput} value={filter} onValueChange={setFilter} />
          <InputGroupAddon align="inline-end">
            {filter ? (
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Clear filter"
                onClick={() => {
                  setFilter("");
                  // The button goes away with the value, so focus moves first.
                  filterInput.current?.focus();
                }}
              >
                <XIcon size={16} aria-hidden="true" />
              </Button>
            ) : null}
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field disabled>
        <FieldLabel>Workspace address</FieldLabel>
        {/* Says the faded suffix is part of a disabled control. */}
        <InputGroup aria-disabled="true">
          <InputGroupInput aria-describedby="input-group-domain" defaultValue="wachiman" />
          <InputGroupAddon align="inline-end" variant="cell" id="input-group-domain">
            .niway.dev
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  );
}

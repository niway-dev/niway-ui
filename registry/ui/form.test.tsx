// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

afterEach(cleanup);

describe("Field, Label, Input and Textarea", () => {
  it("wires Field invalid to the control and label through Base UI data attributes", () => {
    render(
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" />
        <FieldDescription>We only use this for notices.</FieldDescription>
        <FieldError
          errors={[{ message: "Enter a valid email." }, { message: "Enter a valid email." }]}
        />
      </Field>,
    );

    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input.getAttribute("data-invalid")).toBe("");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Enter a valid email.")).toBeTruthy();
    // Duplicate messages collapse to one line, not a list.
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getByText("We only use this for notices.")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("Enter a valid email.");
  });

  it("leaves a valid Field without invalid attributes", () => {
    render(
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input.hasAttribute("data-invalid")).toBe(false);
    expect(input.hasAttribute("aria-invalid")).toBe(false);
  });

  it("renders multiple unique FieldError messages as a list", () => {
    render(
      <FieldError
        errors={[
          { message: "Too short." },
          { message: "Needs a number." },
          { message: "Too short." },
        ]}
      />,
    );
    const alert = screen.getByRole("alert");
    expect(alert.querySelectorAll("li")).toHaveLength(2);
    expect(alert.textContent).toContain("Too short.");
    expect(alert.textContent).toContain("Needs a number.");
  });

  it("styles invalid state from the aria-invalid attribute", () => {
    render(<Input aria-invalid="true" aria-label="Invalid input" />);
    const input = screen.getByRole("textbox", { name: "Invalid input" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("connects Label to Input and exposes its disabled state from data-disabled", () => {
    render(
      <>
        <Label htmlFor="plain" data-disabled>
          Name
        </Label>
        <Input id="plain" />
      </>,
    );
    const label = screen.getByText("Name");
    expect(label.tagName).toBe("LABEL");
    expect(label.hasAttribute("data-disabled")).toBe(true);
    expect(screen.getByRole("textbox", { name: "Name" }).id).toBe("plain");
  });

  it("invalidates Textarea through Field and accepts typed input", async () => {
    const user = userEvent.setup();
    render(
      <Field invalid>
        <FieldLabel>Notes</FieldLabel>
        <Textarea />
      </Field>,
    );
    const textarea = screen.getByRole("textbox", { name: "Notes" });
    expect(textarea.getAttribute("data-invalid")).toBe("");
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
    await user.type(textarea, "hello");
    expect((textarea as HTMLTextAreaElement).value).toBe("hello");
  });

  it("renders form layout parts and separator content", () => {
    render(
      <FieldGroup>
        <FieldSeparator>or</FieldSeparator>
      </FieldGroup>,
    );
    expect(screen.getByText("or").getAttribute("data-slot")).toBe("field-separator-content");
    expect(document.querySelector('[data-slot="field-separator"]')).not.toBeNull();
  });
});

describe("Checkbox", () => {
  it("toggles with keyboard and exposes checked state as a data attribute", async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Email updates" />);
    const checkbox = screen.getByRole("checkbox", { name: "Email updates" });
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
    checkbox.focus();
    await user.keyboard(" ");
    expect(checkbox.getAttribute("aria-checked")).toBe("true");
    expect(checkbox.hasAttribute("data-checked")).toBe(true);
    expect(checkbox.querySelector('[data-slot="checkbox-indicator"]')).not.toBeNull();
    await user.keyboard(" ");
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
  });

  it("renders indeterminate as aria-checked=mixed", () => {
    render(<Checkbox aria-label="Partial" indeterminate />);
    const checkbox = screen.getByRole("checkbox", { name: "Partial" });
    expect(checkbox.getAttribute("aria-checked")).toBe("mixed");
    expect(checkbox.hasAttribute("data-indeterminate")).toBe(true);
  });

  it("takes its accessible name from aria-labelledby, not a wrapping label", () => {
    render(
      <>
        <span id="updates-label">Email updates</span>
        <Checkbox aria-labelledby="updates-label" />
      </>,
    );
    expect(screen.getByRole("checkbox", { name: "Email updates" })).toBeTruthy();
  });

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Disabled" disabled />);
    const checkbox = screen.getByRole("checkbox", { name: "Disabled" });
    expect(checkbox.hasAttribute("data-disabled")).toBe(true);
    await user.click(checkbox);
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
  });

  it("receives invalid state from Field.Root as data-invalid and aria-invalid", () => {
    render(
      <Field invalid orientation="horizontal">
        <Checkbox />
        <FieldLabel>Accept terms</FieldLabel>
      </Field>,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(checkbox.hasAttribute("data-invalid")).toBe(true);
    expect(checkbox.getAttribute("aria-invalid")).toBe("true");
  });

  it("styles invalid state from an explicit aria-invalid prop", () => {
    render(<Checkbox aria-invalid="true" aria-label="Invalid" />);
    expect(screen.getByRole("checkbox", { name: "Invalid" }).getAttribute("aria-invalid")).toBe(
      "true",
    );
  });
});

// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldItem,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider, SliderLabel, SliderValue } from "@/components/ui/slider";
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

    // Both the description and the error are registered as the control's described-by ids.
    const describedBy = input.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    const descriptions = (describedBy ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(descriptions).toContain("We only use this for notices.");
    expect(descriptions).toContain("Enter a valid email.");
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

  it("renders multiple unique FieldError messages from strings and objects as a list", () => {
    render(
      <FieldError
        errors={["Too short.", { message: "Needs a number." }, "Too short.", undefined]}
      />,
    );
    const alert = screen.getByRole("alert");
    expect(alert.querySelectorAll("li")).toHaveLength(2);
    expect(alert.textContent).toContain("Too short.");
    expect(alert.textContent).toContain("Needs a number.");
  });

  it("forwards aria-invalid to the textbox without inventing data-invalid", () => {
    render(<Input aria-invalid="true" aria-label="Invalid input" />);
    const input = screen.getByRole("textbox", { name: "Invalid input" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("data-invalid")).toBe(false);
  });

  it("associates Label htmlFor with Input, focuses it on click and forwards data-disabled", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Label htmlFor="plain" data-disabled>
          Name
        </Label>
        <Input id="plain" />
      </>,
    );
    const label = screen.getByText("Name");
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input.id).toBe("plain");
    await user.click(label);
    expect(document.activeElement).toBe(input);
    expect(label.hasAttribute("data-disabled")).toBe(true);
  });

  it("puts the title slot on FieldTitle", () => {
    render(<FieldTitle>Account</FieldTitle>);
    expect(screen.getByText("Account").getAttribute("data-slot")).toBe("field-title");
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

  it("takes its accessible name from a wrapping label and toggles when the label is clicked", async () => {
    const user = userEvent.setup();
    render(
      // oxlint-disable-next-line eslint-plugin-jsx-a11y/label-has-associated-control -- Base UI Checkbox is a custom control
      <label>
        Email updates
        <Checkbox />
      </label>,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Email updates" });
    await user.click(screen.getByText("Email updates"));
    expect(checkbox.getAttribute("aria-checked")).toBe("true");
  });

  it("takes its accessible name from aria-labelledby", () => {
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

  it("forwards an explicit aria-invalid prop to the checkbox", () => {
    render(<Checkbox aria-invalid="true" aria-label="Invalid" />);
    expect(screen.getByRole("checkbox", { name: "Invalid" }).getAttribute("aria-invalid")).toBe(
      "true",
    );
  });
});

describe("RadioGroup", () => {
  const options = (
    <>
      {/* oxlint-disable-next-line eslint-plugin-jsx-a11y/label-has-associated-control -- Base UI Radio is a custom control */}
      <label>
        <RadioGroupItem value="local" />
        Local terminal
      </label>
      {/* oxlint-disable-next-line eslint-plugin-jsx-a11y/label-has-associated-control -- Base UI Radio is a custom control */}
      <label>
        <RadioGroupItem value="self-hosted" disabled />
        Self-hosted
      </label>
      {/* oxlint-disable-next-line eslint-plugin-jsx-a11y/label-has-associated-control -- Base UI Radio is a custom control */}
      <label>
        <RadioGroupItem value="ci" />
        CI pipeline
      </label>
    </>
  );

  it("selects by click and arrows, and skips disabled items", async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup aria-label="Where reviews run" defaultValue="local">
        {options}
      </RadioGroup>,
    );

    const local = screen.getByRole("radio", { name: "Local terminal" });
    const disabled = screen.getByRole("radio", { name: "Self-hosted" });
    const ci = screen.getByRole("radio", { name: "CI pipeline" });
    expect(local.getAttribute("aria-checked")).toBe("true");
    expect(disabled.getAttribute("aria-checked")).toBe("false");
    expect(disabled.hasAttribute("data-disabled")).toBe(true);

    await user.click(ci);
    expect(ci.getAttribute("aria-checked")).toBe("true");
    expect(local.getAttribute("aria-checked")).toBe("false");

    local.focus();
    await user.keyboard("{ArrowDown}");
    expect(ci.getAttribute("aria-checked")).toBe("true");
    expect(disabled.getAttribute("aria-checked")).toBe("false");
    await user.keyboard("{ArrowUp}");
    expect(local.getAttribute("aria-checked")).toBe("true");
    expect(ci.getAttribute("aria-checked")).toBe("false");
  });

  it("is named by FieldLabel and by aria-labelledby", () => {
    render(
      <>
        <Field>
          <FieldLabel>Where reviews run</FieldLabel>
          <RadioGroup name="where" defaultValue="local">
            {options}
          </RadioGroup>
        </Field>
        <span id="review-group-label">Manual place</span>
        <RadioGroup aria-labelledby="review-group-label" defaultValue="local">
          {options}
        </RadioGroup>
      </>,
    );

    expect(screen.getByRole("radiogroup", { name: "Where reviews run" })).toBeTruthy();
    expect(screen.getByRole("radiogroup", { name: "Manual place" })).toBeTruthy();
  });

  it("marks a label beside its item as disabled, from the FieldItem alone", async () => {
    const user = userEvent.setup();
    render(
      <Field>
        <RadioGroup defaultValue="local">
          <FieldItem>
            <RadioGroupItem value="local" />
            <FieldLabel>Local terminal</FieldLabel>
          </FieldItem>
          <FieldItem>
            <RadioGroupItem value="ci" />
            <FieldLabel>CI pipeline</FieldLabel>
          </FieldItem>
          <FieldItem disabled>
            <RadioGroupItem value="self-hosted" />
            <FieldLabel>Self-hosted</FieldLabel>
          </FieldItem>
        </RadioGroup>
      </Field>,
    );

    const disabled = screen.getByRole("radio", { name: "Self-hosted" });
    expect(disabled.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByText("Self-hosted").hasAttribute("data-disabled")).toBe(true);

    await user.click(screen.getByText("CI pipeline"));
    expect(screen.getByRole("radio", { name: "CI pipeline" }).getAttribute("aria-checked")).toBe(
      "true",
    );
  });

  it("keeps each item's own name and the field description inside a FieldItem", () => {
    render(
      <Field>
        <FieldLabel>Where reviews run</FieldLabel>
        <FieldDescription>Change it at any time.</FieldDescription>
        <RadioGroup defaultValue="local">
          <FieldItem>
            <FieldLabel>
              <RadioGroupItem value="local" />
              Local terminal
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            {/* oxlint-disable-next-line eslint-plugin-jsx-a11y/label-has-associated-control -- Base UI Radio is a custom control */}
            <label>
              <RadioGroupItem value="ci" />
              CI pipeline
            </label>
          </FieldItem>
        </RadioGroup>
      </Field>,
    );

    expect(screen.getByRole("radiogroup", { name: "Where reviews run" })).toBeTruthy();
    for (const name of ["Local terminal", "CI pipeline"]) {
      const radio = screen.getByRole("radio", { name });
      const described = (radio.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent);
      expect(described).toContain("Change it at any time.");
    }
  });

  it("submits the selected value in a form and takes invalid state from Field", async () => {
    const user = userEvent.setup();
    render(
      <Field invalid>
        <FieldLabel>Where reviews run</FieldLabel>
        <form aria-label="Review settings">
          <RadioGroup name="where" defaultValue="local">
            {options}
          </RadioGroup>
        </form>
      </Field>,
    );

    const form = screen.getByRole("form", { name: "Review settings" }) as HTMLFormElement;
    expect(new FormData(form).get("where")).toBe("local");
    const ci = screen.getAllByRole("radio")[2];
    if (!ci) throw new Error("missing radio");
    expect(ci.getAttribute("aria-invalid")).toBe("true");
    expect(ci.hasAttribute("data-invalid")).toBe(true);
    await user.click(ci);
    expect(new FormData(form).get("where")).toBe("ci");
  });
});

describe("Slider", () => {
  it("takes the invalid state and the error of its Field", () => {
    render(
      <Field invalid>
        <Slider defaultValue={[2, 8]} thumbLabels={["Lowest price", "Highest price"]} />
        <FieldError>Pick a narrower range.</FieldError>
      </Field>,
    );

    for (const name of ["Lowest price", "Highest price"]) {
      const input = screen.getByRole("slider", { name });
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(input.closest('[data-slot="slider-thumb"]')?.hasAttribute("data-invalid")).toBe(true);
      const described = (input.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent);
      expect(described).toContain("Pick a narrower range.");
    }
  });

  it("changes with arrows, Home and End", async () => {
    const user = userEvent.setup();
    render(<Slider aria-label="Volume" defaultValue={5} min={0} max={10} />);
    const slider = screen.getByRole("slider", { name: "Volume" }) as HTMLInputElement;
    expect(screen.getAllByRole("slider")).toHaveLength(1);

    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(slider.value).toBe("6");
    expect(slider.getAttribute("aria-valuenow")).toBe("6");
    await user.keyboard("{ArrowLeft}");
    expect(slider.value).toBe("5");
    await user.keyboard("{Home}");
    expect(slider.value).toBe("0");
    await user.keyboard("{End}");
    expect(slider.value).toBe("10");
  });

  it("names range thumbs separately, and a SliderLabel names a single thumb", () => {
    render(
      <>
        <Slider
          aria-label="Allowed range"
          defaultValue={[20, 80]}
          thumbLabels={["Minimum price", "Maximum price"]}
        >
          <SliderValue />
        </Slider>
        <Slider defaultValue={6} min={1} max={10}>
          <SliderLabel>Budget per review</SliderLabel>
          <SliderValue>{(_, values) => `$${values[0] ?? 0}`}</SliderValue>
        </Slider>
      </>,
    );

    expect(screen.getByRole("group", { name: "Allowed range" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Minimum price" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Maximum price" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Budget per review" })).toBeTruthy();
    expect(screen.getByText("$6")).toBeTruthy();
  });

  it("names every thumb after the slider when a range has no thumbLabels", () => {
    render(<Slider aria-label="Price" defaultValue={[20, 80]} />);
    expect(screen.getAllByRole("slider", { name: "Price" })).toHaveLength(2);
  });

  it("calls onValueChange on keyboard changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Slider
        aria-label="Volume"
        defaultValue={5}
        min={0}
        max={10}
        onValueChange={onValueChange}
      />,
    );
    const slider = screen.getByRole("slider", { name: "Volume" });
    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0]?.[0]).toBe(6);
  });

  it("submits single and range values in a form", () => {
    render(
      <form aria-label="Review settings">
        <Slider name="volume" aria-label="Volume" defaultValue={5} />
        <Slider
          name="range"
          aria-label="Range"
          defaultValue={[20, 80]}
          thumbLabels={["Min", "Max"]}
        />
      </form>,
    );
    const form = screen.getByRole("form", { name: "Review settings" }) as HTMLFormElement;
    const data = new FormData(form);
    expect(data.get("volume")).toBe("5");
    expect(data.getAll("range")).toEqual(["20", "80"]);
  });

  it("supports vertical orientation, disabled state and explicit invalid state", () => {
    render(
      <>
        <Slider aria-label="Level" orientation="vertical" disabled defaultValue={3} />
        <Slider aria-label="Invalid level" aria-invalid="true" defaultValue={3} />
      </>,
    );
    const level = screen.getByRole("slider", { name: "Level" });
    expect(level.getAttribute("aria-orientation")).toBe("vertical");
    expect(level.hasAttribute("disabled")).toBe(true);
    const root = document.querySelector('[data-slot="slider"]');
    expect(root?.getAttribute("data-orientation")).toBe("vertical");
    expect(root?.hasAttribute("data-disabled")).toBe(true);
    const invalidThumb = document.querySelectorAll('[data-slot="slider-thumb"]')[1];
    expect(invalidThumb?.hasAttribute("data-invalid")).toBe(true);
  });
});

describe("InputGroup", () => {
  it("lets a Field label and describe the input, and mark it invalid", () => {
    render(
      <Field invalid>
        <FieldLabel>Per-PR budget</FieldLabel>
        <InputGroup>
          <InputGroupAddon variant="cell" id="currency">
            $
          </InputGroupAddon>
          <InputGroupInput aria-describedby="currency" />
        </InputGroup>
        <FieldError>Enter an amount.</FieldError>
      </Field>,
    );

    const input = screen.getByRole("textbox", { name: "Per-PR budget" });
    expect(input.getAttribute("data-invalid")).toBe("");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    // The addon's text and the error both describe the input.
    const descriptions = (input.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(descriptions).toContain("$");
    expect(descriptions).toContain("Enter an amount.");
  });

  it("focuses the input when a text addon or a key is clicked", async () => {
    const user = userEvent.setup();
    render(
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput aria-label="Website" />
        <InputGroupAddon align="inline-end">
          <Kbd>⌘K</Kbd>
        </InputGroupAddon>
      </InputGroup>,
    );
    const input = screen.getByRole("textbox", { name: "Website" });

    await user.click(screen.getByText("https://"));
    expect(document.activeElement).toBe(input);
    input.blur();
    await user.click(screen.getByText("⌘K"));
    expect(document.activeElement).toBe(input);
  });

  it("does not blur a focused input when its addon is clicked", async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    render(
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput aria-label="Website" onBlur={onBlur} />
      </InputGroup>,
    );
    await user.click(screen.getByRole("textbox", { name: "Website" }));
    await user.click(screen.getByText("https://"));

    expect(onBlur).not.toHaveBeenCalled();
  });

  it("leaves a click on a control in an addon to that control", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(
      <InputGroup>
        <InputGroupInput aria-label="Filter" />
        <InputGroupAddon align="inline-end">
          <button type="button" onClick={onClear}>
            <span>Clear</span>
          </button>
          <a href="#help">Help</a>
        </InputGroupAddon>
      </InputGroup>,
    );
    const input = screen.getByRole("textbox", { name: "Filter" });

    await user.click(screen.getByText("Clear"));
    expect(onClear).toHaveBeenCalledOnce();
    expect(document.activeElement).not.toBe(input);
    await user.click(screen.getByRole("link", { name: "Help" }));
    expect(document.activeElement).not.toBe(input);
  });

  it("ignores a click from a popup an addon opened, and one the caller handled", async () => {
    const user = userEvent.setup();
    render(
      <InputGroup>
        <InputGroupAddon onClick={(event) => event.preventDefault()}>Handled</InputGroupAddon>
        <InputGroupInput aria-label="Filter" />
        <InputGroupAddon align="inline-end">
          {createPortal(<span>In a popup</span>, document.body)}
        </InputGroupAddon>
      </InputGroup>,
    );
    const input = screen.getByRole("textbox", { name: "Filter" });

    await user.click(screen.getByText("Handled"));
    await user.click(screen.getByText("In a popup"));
    expect(document.activeElement).not.toBe(input);
  });

  it("disables the input from a disabled Field, and a text addon does not focus it", async () => {
    const user = userEvent.setup();
    render(
      <Field disabled>
        <FieldLabel>Address</FieldLabel>
        <InputGroup>
          <InputGroupInput />
          <InputGroupAddon align="inline-end">.niway.dev</InputGroupAddon>
        </InputGroup>
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Address" }) as HTMLInputElement;

    expect(input.disabled).toBe(true);
    await user.click(screen.getByText(".niway.dev"));
    expect(document.activeElement).not.toBe(input);
  });
});

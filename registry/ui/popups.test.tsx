// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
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
} from "@/components/ui/combobox";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetSide,
} from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

afterEach(cleanup);

const slot = (name: string) => document.querySelector(`[data-slot="${name}"]`);

describe("Popover", () => {
  it("opens as a named dialog, closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger render={<Button variant="outline">Filters</Button>} />
        <PopoverContent>
          <PopoverTitle>Filter results</PopoverTitle>
          <PopoverDescription>Only matching rows stay.</PopoverDescription>
          <input aria-label="Query" />
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Filters" });
    expect(trigger.getAttribute("data-slot")).toBe("popover-trigger");

    await user.click(trigger);
    const popup = await screen.findByRole("dialog", { name: "Filter results" });
    expect(popup.getAttribute("data-slot")).toBe("popover-content");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Query")));

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });
});

describe("Tooltip", () => {
  it("shows on keyboard focus and hides on Escape; the trigger keeps its own name", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger render={<Button aria-label="Add item">+</Button>} />
          <TooltipContent>Add item to the list</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.tab();
    const trigger = screen.getByRole("button", { name: "Add item" });
    expect(document.activeElement).toBe(trigger);
    await waitFor(() => expect(slot("tooltip-content")?.textContent).toBe("Add item to the list"));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(slot("tooltip-content")).toBeNull());
  });
});

const people = ["Ada Lovelace", "Grace Hopper", "Alan Turing"];

function Single({ onValueChange }: { onValueChange?: (value: string | null) => void }) {
  return (
    <Combobox items={people} onValueChange={onValueChange}>
      <ComboboxInput aria-label="Assignee" showClear />
      <ComboboxContent>
        <ComboboxEmpty>No person found.</ComboboxEmpty>
        <ComboboxList>
          {(person: string) => (
            <ComboboxItem key={person} value={person}>
              {person}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

describe("Combobox", () => {
  it("filters by typing, selects with the keyboard and clears", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Single onValueChange={onValueChange} />);
    const input = screen.getByRole("combobox", { name: "Assignee" }) as HTMLInputElement;
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();

    await user.type(input, "gra");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await user.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(input.value).toBe("Grace Hopper"));
    expect(onValueChange.mock.lastCall?.[0]).toBe("Grace Hopper");

    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    await waitFor(() => expect(input.value).toBe(""));
    expect(onValueChange.mock.lastCall?.[0]).toBeNull();
  });

  it("opens from its button and says so when nothing matches", async () => {
    const user = userEvent.setup();
    render(<Single />);
    await user.click(screen.getByRole("button", { name: "Show options" }));
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(3));
    await user.type(screen.getByRole("combobox", { name: "Assignee" }), "zzz");
    await waitFor(() => expect(screen.queryAllByRole("option")).toHaveLength(0));
    expect(slot("combobox-empty")?.textContent).toBe("No person found.");
  });

  it("names its button for what it does, also inside a Field", () => {
    render(
      <Field>
        <FieldLabel>Assignee</FieldLabel>
        <Combobox items={people} defaultValue="Ada Lovelace">
          <ComboboxInput showClear triggerLabel="Open people" clearLabel="Unassign" />
        </Combobox>
      </Field>,
    );
    expect(screen.getByRole("combobox", { name: "Assignee" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Open people" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Unassign" })).toBeTruthy();
  });

  it("moves focus to the input when its button is clicked without a press", async () => {
    render(<Single />);
    screen.getByRole("button", { name: "Show options" }).click();
    expect(document.activeElement).toBe(screen.getByRole("combobox", { name: "Assignee" }));
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(3));
  });

  it("names a chip's remove button after its text", () => {
    render(
      <Combobox items={people} multiple defaultValue={["Ada Lovelace"]}>
        <ComboboxChips>
          <ComboboxChip>Ada Lovelace</ComboboxChip>
          <ComboboxChipsInput aria-label="Reviewers" />
        </ComboboxChips>
      </Combobox>,
    );
    expect(screen.getByRole("button", { name: "Remove Ada Lovelace" })).toBeTruthy();
  });

  it("keeps several values as removable chips", async () => {
    const user = userEvent.setup();
    render(
      <Combobox items={people} multiple defaultValue={["Ada Lovelace", "Alan Turing"]}>
        <ComboboxChips>
          <ComboboxValue>
            {(selected: string[]) =>
              selected.map((person) => (
                <ComboboxChip key={person} removeLabel={`Remove ${person}`}>
                  {person}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput aria-label="Reviewers" />
        </ComboboxChips>
      </Combobox>,
    );
    expect(document.querySelectorAll('[data-slot="combobox-chip"]')).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Remove Ada Lovelace" }));
    await waitFor(() =>
      expect(document.querySelectorAll('[data-slot="combobox-chip"]')).toHaveLength(1),
    );
  });
});

function SheetFixture({ side }: { side?: SheetSide }) {
  return (
    <Sheet>
      <SheetTrigger render={<Button>Open sheet</Button>} />
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Edit filters</SheetTitle>
          <SheetDescription>Applied as you change them.</SheetDescription>
        </SheetHeader>
        <SheetFooter showCloseButton closeLabel="Done" />
      </SheetContent>
    </Sheet>
  );
}

describe("Sheet", () => {
  it("opens a named dialog on the requested side and returns focus on Escape", async () => {
    const user = userEvent.setup();
    render(<SheetFixture side="left" />);
    const trigger = screen.getByRole("button", { name: "Open sheet" });
    expect(trigger.getAttribute("data-slot")).toBe("sheet-trigger");
    await user.click(trigger);
    const sheet = await screen.findByRole("dialog", { name: "Edit filters" });
    expect(sheet.getAttribute("data-slot")).toBe("sheet-content");
    expect(sheet.getAttribute("data-side")).toBe("left");
    expect(slot("sheet-footer")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("slides from the right by default", async () => {
    const user = userEvent.setup();
    render(<SheetFixture />);
    await user.click(screen.getByRole("button", { name: "Open sheet" }));
    const sheet = await screen.findByRole("dialog");
    expect(sheet.getAttribute("data-side")).toBe("right");
  });
});

function ConfirmFixture({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="destructive">Delete project</Button>} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

describe("AlertDialog", () => {
  it("is an alertdialog that starts on Cancel and ignores outside clicks", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ConfirmFixture onConfirm={onConfirm} />);
    const trigger = screen.getByRole("button", { name: "Delete project" });
    await user.click(trigger);

    const dialog = await screen.findByRole("alertdialog", { name: "Delete this project?" });
    expect(dialog.getAttribute("data-slot")).toBe("alert-dialog-content");
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    const cancel = screen.getByRole("button", { name: "Cancel" });
    await waitFor(() => expect(document.activeElement).toBe(cancel));

    await user.click(slot("dialog-overlay") as HTMLElement);
    expect(screen.getByRole("alertdialog")).toBeTruthy();

    // The action does not close the dialog by itself.
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.getByRole("alertdialog")).toBeTruthy();

    await user.click(cancel);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
});

// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { DrawerSelect, type DrawerSelectProps } from "@/components/ui/drawer-select";
import { Label } from "@/components/ui/label";

afterEach(cleanup);

describe("Drawer", () => {
  const Fixture = () => (
    <Drawer>
      <DrawerTrigger render={<Button>Notifications</Button>} />
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Notifications</DrawerTitle>
          <DrawerDescription>Choose what reaches you.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button>Done</Button>} />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );

  it("opens as a dialog named and described by its header", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Notifications" }));
    const drawer = await screen.findByRole("dialog", { name: "Notifications" });
    expect(drawer.getAttribute("aria-describedby")).toBe(
      screen.getByText("Choose what reaches you.").id,
    );
  });

  it.each(["Done", "Close"])("closes from %s and returns focus", async (name) => {
    render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Notifications" });
    await userEvent.click(trigger);
    await screen.findByRole("dialog");
    await userEvent.click(screen.getByRole("button", { name }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("closes with Escape", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Notifications" }));
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("DrawerSelect in a drawer", () => {
  const items = [
    { value: "free", label: "Free", description: "One project." },
    { value: "team", label: "Team" },
    { value: "legacy", label: "Legacy", disabled: true },
    { value: "trial", label: "Trial" },
  ];

  const setup = (props: Partial<DrawerSelectProps> = {}) => {
    const onValueChange = vi.fn();
    render(
      <form data-testid="form">
        <Label htmlFor="plan">Plan</Label>
        <DrawerSelect
          id="plan"
          items={items}
          mode="drawer"
          name="plan"
          onValueChange={onValueChange}
          title="Choose a plan"
          {...props}
        />
      </form>,
    );
    const trigger = screen.getByRole("combobox", { name: "Plan" });
    const open = async () => {
      await userEvent.click(trigger);
      const drawer = await screen.findByRole("dialog", { name: "Choose a plan" });
      return within(drawer);
    };
    const submitted = () =>
      new FormData(screen.getByTestId<HTMLFormElement>("form")).get("plan") ?? "";
    return { onValueChange, open, submitted, trigger };
  };

  const focused = (name: string) =>
    waitFor(() => expect(document.activeElement).toBe(screen.getByRole("option", { name })));

  it("shows the placeholder, then the picked label, and submits the value", async () => {
    const { onValueChange, open, submitted, trigger } = setup({ placeholder: "No plan" });
    expect(trigger.textContent).toBe("No plan");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(submitted()).toBe("");

    const drawer = await open();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(drawer.getByRole("option", { name: "Team" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onValueChange.mock.calls).toEqual([["team"]]);
    expect(trigger.textContent).toBe("Team");
    expect(submitted()).toBe("team");
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("names an option by both of its lines", async () => {
    const { open } = setup();
    expect((await open()).getByRole("option", { name: "Free One project." })).not.toBeNull();
  });

  it("starts on the chosen option and moves past disabled ones", async () => {
    const { onValueChange, open } = setup({ defaultValue: "team" });
    const drawer = await open();
    expect(drawer.getByRole("option", { name: "Team" }).getAttribute("aria-selected")).toBe("true");
    await focused("Team");
    await userEvent.keyboard("{ArrowDown}");
    await focused("Trial");
    await userEvent.keyboard("{ArrowDown}");
    await focused("Trial");
    await userEvent.keyboard("{Home}");
    await focused("Free One project.");
    await userEvent.keyboard("{End}{Enter}");
    await waitFor(() => expect(onValueChange.mock.calls).toEqual([["trial"]]));
  });

  it("finds an option by typing", async () => {
    const { open } = setup();
    await open();
    await focused("Free One project.");
    await userEvent.keyboard("t");
    await focused("Team");
    await userEvent.keyboard("r");
    await focused("Trial");
  });

  it("picks with space right after an arrow key ends a search", async () => {
    const { onValueChange, open } = setup();
    await open();
    await focused("Free One project.");
    await userEvent.keyboard("t");
    await focused("Team");
    await userEvent.keyboard("{ArrowDown}");
    await focused("Trial");
    await userEvent.keyboard(" ");
    await waitFor(() => expect(onValueChange.mock.calls).toEqual([["trial"]]));
  });

  it.each(["ArrowDown", "ArrowUp"])("opens with %s on the trigger", async (key) => {
    const { trigger } = setup({ defaultValue: "team" });
    act(() => trigger.focus());
    await userEvent.keyboard(`{${key}}`);
    await focused("Team");
  });

  it("ignores a disabled option", async () => {
    const { onValueChange, open } = setup();
    const option = (await open()).getByRole("option", { name: "Legacy" });
    expect(option.getAttribute("aria-disabled")).toBe("true");
    act(() => option.click());
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).not.toBeNull();
  });

  it("stays closed when disabled", async () => {
    const { trigger } = setup({ disabled: true });
    await userEvent.click(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps showing a controlled value until the parent changes it", async () => {
    const { onValueChange, open, trigger } = setup({ value: "free" });
    await userEvent.click((await open()).getByRole("option", { name: "Team" }));
    expect(onValueChange.mock.calls).toEqual([["team"]]);
    expect(trigger.textContent).toBe("Free");
  });
});

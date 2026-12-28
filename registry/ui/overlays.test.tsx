// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toaster, toast } from "@/components/ui/toast";

afterEach(() => {
  cleanup();
});

function MenuFixture({ onAction }: { onAction: (action: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline">Open menu</Button>} />
      <DropdownMenuContent>
        <DropdownMenuLabel>Account</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onAction("profile")}>Profile</DropdownMenuItem>
          <DropdownMenuItem disabled>Disabled item</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAction("delete")} variant="destructive">
            Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem defaultChecked>Show archived</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup defaultValue="a">
          <DropdownMenuRadioItem value="a">Option A</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="b">Option B</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>More tools</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Sub item</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe("DropdownMenu", () => {
  it("opens from a Button render trigger, supports keyboard highlight, Escape and focus return", async () => {
    const user = userEvent.setup();
    render(<MenuFixture onAction={() => {}} />);
    const trigger = screen.getByRole("button", { name: "Open menu" });
    expect(trigger.getAttribute("data-slot")).toBe("dropdown-menu-trigger");
    expect(trigger.getAttribute("data-variant")).toBe("outline");

    await user.click(trigger);
    const menu = await screen.findByRole("menu");
    expect(menu.getAttribute("data-slot")).toBe("dropdown-menu-content");

    await user.keyboard("{ArrowDown}");
    await waitFor(() => {
      expect(menu.querySelector("[data-highlighted]")).not.toBeNull();
    });
    const firstHighlight = menu.querySelector("[data-highlighted]")?.textContent;
    await user.keyboard("{ArrowDown}");
    await waitFor(() => {
      const highlighted = menu.querySelector("[data-highlighted]")?.textContent;
      expect(highlighted).not.toBeNull();
      expect(highlighted).not.toBe(firstHighlight);
    });

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
    expect(document.activeElement).toBe(trigger);
  });

  it("runs the item action and closes, while disabled items ignore clicks", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<MenuFixture onAction={onAction} />);

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const disabled = await screen.findByRole("menuitem", { name: "Disabled item" });
    expect(disabled.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(disabled);
    expect(onAction).not.toHaveBeenCalled();

    const deleteItem = screen.getByRole("menuitem", { name: "Delete" });
    expect(deleteItem.getAttribute("data-variant")).toBe("destructive");
    fireEvent.click(deleteItem);
    expect(onAction).toHaveBeenCalledWith("delete");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
  });

  it("toggles checkbox items and changes radio selection without closing", async () => {
    const user = userEvent.setup();
    render(<MenuFixture onAction={() => {}} />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));

    const checkbox = await screen.findByRole("menuitemcheckbox", { name: "Show archived" });
    expect(checkbox.getAttribute("aria-checked")).toBe("true");
    await user.click(checkbox);
    await waitFor(() => {
      expect(checkbox.getAttribute("aria-checked")).toBe("false");
    });
    expect(screen.getByRole("menu")).toBeTruthy();

    const optionA = screen.getByRole("menuitemradio", { name: "Option A" });
    const optionB = screen.getByRole("menuitemradio", { name: "Option B" });
    expect(optionA.getAttribute("aria-checked")).toBe("true");
    await user.click(optionB);
    await waitFor(() => {
      expect(optionB.getAttribute("aria-checked")).toBe("true");
    });
    expect(optionA.getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("menu")).toBeTruthy();
  });

  it("opens a submenu from its trigger", async () => {
    const user = userEvent.setup();
    render(<MenuFixture onAction={() => {}} />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const subTrigger = await screen.findByRole("menuitem", { name: "More tools" });
    expect(subTrigger.getAttribute("aria-haspopup")).toBe("menu");
    subTrigger.focus();
    await user.keyboard("{ArrowRight}");
    expect(await screen.findByRole("menuitem", { name: "Sub item" })).toBeTruthy();
  });
});

describe("Toast", () => {
  it("shows a success toast from the module helper and closes it from the close button", async () => {
    const user = userEvent.setup();
    render(<Toaster closeLabel="Dismiss" richColors />);
    act(() => {
      toast.success("Changes saved", { description: "Your profile was updated." });
    });
    const toastRoot = await screen.findByRole("dialog", { name: "Changes saved" });
    expect(toastRoot.getAttribute("data-slot")).toBe("toast");
    expect(toastRoot.getAttribute("data-type")).toBe("success");
    expect(screen.getByText("Your profile was updated.")).toBeTruthy();

    // The close button is revealed to assistive tech while the viewport expands.
    await user.hover(toastRoot);
    await user.click(await screen.findByRole("button", { name: "Dismiss" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Changes saved" })).toBeNull();
    });
  });

  it("runs a toast action and renders plain message toasts without a tone icon", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Toaster />);
    act(() => {
      toast.error("Could not save", {
        action: { label: "Retry", onClick },
      });
      toast("Copied to clipboard");
    });

    const errorToast = await screen.findByRole("dialog", { name: "Could not save" });
    expect(errorToast.getAttribute("data-type")).toBe("error");
    const retry = screen.getByRole("button", { name: "Retry" });
    expect(retry.getAttribute("data-slot")).toBe("toast-action");
    await user.click(retry);
    expect(onClick).toHaveBeenCalledTimes(1);

    const plain = screen.getByRole("dialog", { name: "Copied to clipboard" });
    expect(plain.querySelector('[data-slot="toast-icon"]')).toBeNull();
    expect(errorToast.querySelector('[data-slot="toast-icon"]')).not.toBeNull();
  });

  it("dismisses a toast programmatically", async () => {
    render(<Toaster />);
    let id = "";
    act(() => {
      id = toast.info("Heads up");
    });
    expect(await screen.findByRole("dialog", { name: "Heads up" })).toBeTruthy();
    act(() => {
      toast.dismiss(id);
    });
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Heads up" })).toBeNull();
    });
  });
});

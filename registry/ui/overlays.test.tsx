// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { MouseEvent } from "react";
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
  act(() => {
    toast.dismiss();
  });
  cleanup();
});

function MenuFixture({ onAction }: { onAction: (action: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline">Open menu</Button>} />
      <DropdownMenuContent>
        <DropdownMenuLabel>Loose label</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Account</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onAction("profile")}>Profile</DropdownMenuItem>
          <DropdownMenuItem disabled>Disabled item</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAction("delete")} variant="destructive">
            Delete
          </DropdownMenuItem>
          <DropdownMenuItem render={<a href="#docs">Docs</a>} />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Visibility</DropdownMenuLabel>
          <DropdownMenuCheckboxItem defaultChecked>Show archived</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuRadioGroup defaultValue="a">
          <DropdownMenuLabel>Choice</DropdownMenuLabel>
          <DropdownMenuRadioItem value="a">Option A</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="b">Option B</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>More tools</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuLabel>Submenu label</DropdownMenuLabel>
              <DropdownMenuItem>Sub item</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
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
    // Labels inside a group name it; a label outside a group renders as a plain div.
    expect(screen.getByRole("group", { name: "Account" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Visibility" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Choice" })).toBeTruthy();
    expect(screen.getByText("Loose label").getAttribute("aria-hidden")).toBeNull();
    const docs = screen.getByRole("menuitem", { name: "Docs" });
    expect(docs.tagName).toBe("A");
    expect(docs.getAttribute("href")).toBe("#docs");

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
    // A loose label inside the submenu must not take over the outer group's name.
    expect(screen.getByRole("group", { name: "Account" })).toBeTruthy();
    const submenuLabel = screen.getByText("Submenu label");
    expect(submenuLabel.getAttribute("aria-hidden")).toBeNull();
  });
});

describe("Toast", () => {
  it("queues only before the first mount, keeps queued promise loading open, and stops after unmount", async () => {
    let resolvePromise!: (value: string) => void;
    const promise = new Promise<string>((resolve) => {
      resolvePromise = resolve;
    });
    const originalWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: undefined,
      writable: true,
    });
    try {
      toast.info("Server toast", { duration: 0 });
    } finally {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: originalWindow,
        writable: true,
      });
    }
    act(() => {
      toast.info("Early toast", { duration: 0 });
    });
    const promiseToast = toast.promise(promise, {
      error: "Queued failed",
      loading: "Queued loading",
      success: "Queued loaded",
    });

    const { unmount } = render(<Toaster timeout={50} />);
    expect(await screen.findByRole("dialog", { name: "Early toast" })).toBeTruthy();
    const loading = await screen.findByRole("dialog", { name: "Queued loading" });
    expect(loading.getAttribute("data-type")).toBe("loading");
    expect(screen.queryByRole("dialog", { name: "Server toast" })).toBeNull();

    // The queued loading toast has timeout 0, so the provider timeout cannot close it early.
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(screen.getByRole("dialog", { name: "Queued loading" })).toBeTruthy();

    await act(async () => {
      resolvePromise("ok");
      await promiseToast;
    });
    const loaded = await screen.findByRole("dialog", { name: "Queued loaded" });
    expect(loaded.getAttribute("data-type")).toBe("success");
    // Once settled, it clears timeout 0 and uses the provider timeout again.
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Queued loaded" })).toBeNull();
    });

    // After the last Toaster unmounts, calls are no longer queued without bound.
    unmount();
    act(() => {
      toast.info("After unmount", { duration: 0 });
    });
    render(<Toaster timeout={50} />);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(screen.queryByRole("dialog", { name: "After unmount" })).toBeNull();
  });

  it("keeps toasts open when the Toaster timeout is Infinity", async () => {
    render(<Toaster timeout={Infinity} />);
    act(() => {
      toast.info("Provider persistent");
    });
    expect(await screen.findByRole("dialog", { name: "Provider persistent" })).toBeTruthy();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByRole("dialog", { name: "Provider persistent" })).toBeTruthy();
  });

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
    // The action closes its toast after the handler returns.
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Could not save" })).toBeNull();
    });

    const plain = screen.getByRole("dialog", { name: "Copied to clipboard" });
    expect(plain.querySelector('[data-slot="toast-icon"]')).toBeNull();
  });

  it("keeps the toast open when its action calls preventDefault", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: MouseEvent<HTMLButtonElement>) => event.preventDefault());
    render(<Toaster />);
    act(() => {
      toast.error("Sticky error", { action: { label: "Keep open", onClick } });
    });
    const toastRoot = await screen.findByRole("dialog", { name: "Sticky error" });
    await user.click(screen.getByRole("button", { name: "Keep open" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog", { name: "Sticky error" })).toBe(toastRoot);
  });

  it("shows a loading icon while toast.promise is pending and a success icon after", async () => {
    render(<Toaster />);
    let resolvePromise!: (value: string) => void;
    const promise = new Promise<string>((resolve) => {
      resolvePromise = resolve;
    });
    act(() => {
      void toast.promise(promise, {
        error: "Load failed",
        loading: "Loading data",
        success: "Data loaded",
      });
    });
    const loading = await screen.findByRole("dialog", { name: "Loading data" });
    expect(loading.getAttribute("data-type")).toBe("loading");
    expect(loading.querySelector('[data-slot="toast-icon"] [data-slot="spinner"]')).not.toBeNull();
    await act(async () => {
      resolvePromise("ok");
      await promise;
    });
    const loaded = await screen.findByRole("dialog", { name: "Data loaded" });
    expect(loaded.getAttribute("data-type")).toBe("success");
    expect(loaded.querySelector('[data-slot="toast-icon"] svg')).not.toBeNull();
  });

  it("dismisses every toast when toast.dismiss() has no id", async () => {
    render(<Toaster />);
    act(() => {
      toast.info("First", { duration: 0 });
      toast.info("Second", { duration: 0 });
    });
    expect(await screen.findByRole("dialog", { name: "First" })).toBeTruthy();
    expect(await screen.findByRole("dialog", { name: "Second" })).toBeTruthy();
    act(() => {
      toast.dismiss();
    });
    await waitFor(() => {
      expect(screen.queryAllByRole("dialog")).toHaveLength(0);
    });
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

// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

afterEach(cleanup);

describe("Switch", () => {
  it("toggles with the keyboard and by its label", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Field orientation="horizontal">
        <Switch onCheckedChange={onChange} />
        <FieldLabel>Notifications</FieldLabel>
      </Field>,
    );
    const control = screen.getByRole("switch", { name: "Notifications" });
    expect(control.getAttribute("data-slot")).toBe("switch");
    expect(control.getAttribute("aria-checked")).toBe("false");
    await user.tab();
    await user.keyboard(" ");
    expect(control.getAttribute("aria-checked")).toBe("true");
    expect(control.hasAttribute("data-checked")).toBe(true);
    await user.click(screen.getByText("Notifications"));
    expect(control.getAttribute("aria-checked")).toBe("false");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="Locked" disabled onCheckedChange={onChange} size="sm" />);
    const control = screen.getByRole("switch", { name: "Locked" });
    expect(control.getAttribute("data-size")).toBe("sm");
    await user.click(control);
    expect(onChange).not.toHaveBeenCalled();
    expect(control.hasAttribute("data-disabled")).toBe(true);
  });
});

describe("Alert", () => {
  it("is a live alert with its parts, and takes another role for static text", () => {
    render(
      <>
        <Alert variant="destructive">
          <AlertTitle>Payment failed</AlertTitle>
          <AlertDescription>Check the card.</AlertDescription>
          <AlertAction>
            <button type="button">Retry</button>
          </AlertAction>
        </Alert>
        <Alert role="note">Saved drafts are kept.</Alert>
      </>,
    );
    const alert = screen.getByRole("alert");
    expect(alert.getAttribute("data-variant")).toBe("destructive");
    expect(alert.textContent).toBe("Payment failedCheck the card.Retry");
    expect(screen.getByRole("note").getAttribute("data-slot")).toBe("alert");
  });
});

describe("Avatar", () => {
  it("shows the fallback while the picture has not loaded", () => {
    render(
      <AvatarGroup>
        <Avatar size="lg">
          <AvatarImage src="/missing.png" alt="Ada Lovelace" />
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>,
    );
    expect(screen.getByText("AL").getAttribute("data-slot")).toBe("avatar-fallback");
    expect(document.querySelector('[data-slot="avatar"]')?.getAttribute("data-size")).toBe("lg");
    expect(screen.getByText("+3").getAttribute("data-slot")).toBe("avatar-group-count");
  });
});

function AccordionFixture() {
  return (
    <Accordion>
      <AccordionItem value="shipping">
        <AccordionTrigger headingLevel={2}>Shipping</AccordionTrigger>
        <AccordionContent>Ships in two days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Returns</AccordionTrigger>
        <AccordionContent>Thirty days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="gift" disabled>
        <AccordionTrigger>Gift cards</AccordionTrigger>
        <AccordionContent>Not available.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

describe("Accordion", () => {
  it("opens one section at a time inside headings of the chosen level", async () => {
    const user = userEvent.setup();
    render(<AccordionFixture />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Shipping");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);

    const shipping = screen.getByRole("button", { name: "Shipping" });
    const returns = screen.getByRole("button", { name: "Returns" });
    await user.click(shipping);
    expect(shipping.getAttribute("aria-expanded")).toBe("true");
    expect(shipping.hasAttribute("data-panel-open")).toBe(true);
    expect(screen.getByText("Ships in two days.")).toBeTruthy();

    returns.focus();
    await user.keyboard("{Enter}");
    expect(returns.getAttribute("aria-expanded")).toBe("true");
    await waitFor(() => expect(shipping.getAttribute("aria-expanded")).toBe("false"));
  });

  it("keeps a disabled section closed", async () => {
    const user = userEvent.setup();
    render(<AccordionFixture />);
    const gift = screen.getByRole("button", { name: "Gift cards" });
    await user.click(gift);
    expect(gift.getAttribute("aria-expanded")).toBe("false");
    expect(gift.hasAttribute("data-disabled")).toBe(true);
  });
});

describe("Tabs", () => {
  it("moves with arrows, selects with Enter and shows that panel", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="account">
        <TabsList aria-label="Settings" variant="line">
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>
        <TabsContent value="account">Account panel</TabsContent>
        <TabsContent value="billing">Billing panel</TabsContent>
      </Tabs>,
    );
    const account = screen.getByRole("tab", { name: "Account" });
    const billing = screen.getByRole("tab", { name: "Billing" });
    expect(screen.getByRole("tablist", { name: "Settings" }).getAttribute("data-variant")).toBe(
      "line",
    );
    expect(account.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("Account panel");

    account.focus();
    await user.keyboard("{ArrowRight}{Enter}");
    expect(billing.getAttribute("aria-selected")).toBe("true");
    expect(billing.hasAttribute("data-active")).toBe(true);
    await waitFor(() => expect(screen.getByRole("tabpanel").textContent).toBe("Billing panel"));
  });
});

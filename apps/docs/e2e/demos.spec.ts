import { expect, test, type Page } from "@playwright/test";
import { axeViolations, components, demo, visit, watchErrors } from "./helpers";

type Check = (page: Page) => Promise<void>;

// One interaction per component. A registry component without an entry fails.
const checks: Record<string, Check> = {
  accordion: async (page) => {
    const first = demo(page).getByRole("button", { name: "Who owns the code?" });
    const second = demo(page).getByRole("button", { name: "Do I need Tailwind?" });
    await second.click();
    await expect(second).toHaveAttribute("aria-expanded", "true");
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await expect(demo(page)).toContainText("No. Styles are StyleX.");
  },
  alert: async (page) => {
    // The caller's icon takes the tone and the text does not.
    const success = demo(page).getByRole("note").filter({ hasText: "Backup finished" });
    await expect(success.locator("svg")).toHaveCSS("color", "rgb(22, 163, 74)");
    await expect(success.locator('[data-slot="alert-title"]')).toHaveCSS("color", "rgb(9, 9, 11)");
    await demo(page).getByRole("button", { name: "Retry" }).click();
    await expect(demo(page).getByRole("alert")).toHaveText("Retry 1 queued.");
  },
  "alert-dialog": async (page) => {
    const trigger = demo(page).getByRole("button", { name: "Delete project" });
    await trigger.click();
    const dialog = page.getByRole("alertdialog", { name: "Delete this project?" });
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await dialog.getByRole("button", { name: "Delete" }).click();
    await expect(demo(page).getByRole("status")).toHaveText("Project deleted");
  },
  avatar: async (page) => {
    await expect(demo(page).getByRole("img", { name: "Grace Hopper" })).toBeVisible();
    await expect(demo(page).getByRole("img", { name: "Online" })).toBeVisible();
    await expect(demo(page)).toContainText("+3");
  },
  breadcrumb: async (page) => {
    await expect(demo(page).getByText("Breadcrumb", { exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await demo(page).getByRole("link", { name: "Components" }).click();
    await expect(page).toHaveURL(/\/components\/$/);
  },
  chart: async (page) => {
    const bars = demo(page).locator(".recharts-bar-rectangle path");
    await expect(bars).toHaveCount(12);
    await bars.nth(1).hover();
    await expect(demo(page).locator('[data-slot="chart-tooltip"]')).toHaveText(
      "FebDesktop305Mobile200",
    );
  },
  combobox: async (page) => {
    const country = demo(page).getByRole("combobox", { name: "Country" });
    await country.fill("per");
    await page.getByRole("option", { name: "Peru" }).click();
    await expect(demo(page).getByRole("status")).toHaveText("Country: Peru");
    await demo(page).getByRole("button", { name: "Remove bug" }).click();
    await expect(demo(page).getByRole("button", { name: "Remove bug" })).toHaveCount(0);
  },
  drawer: async (page) => {
    const trigger = demo(page).getByRole("button", { name: "Notifications" });
    const drawer = page.getByRole("dialog", { name: "Notifications" });
    await trigger.click();
    await drawer.getByRole("switch", { name: "Mute this project" }).click();
    await drawer.getByRole("button", { name: "Done" }).click();
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(demo(page).getByRole("status")).toHaveText("Notifications are muted");

    // Dragging the handle down closes it too. With a mouse, text in the drawer selects instead.
    await trigger.click();
    const handle = await drawer.locator('[data-slot="drawer-handle"]').boundingBox();
    if (handle === null) throw new Error("the drawer is not rendered");
    const x = handle.x + handle.width / 2;
    await page.mouse.move(x, handle.y + 1);
    await page.mouse.down();
    await page.mouse.move(x, handle.y + 400, { steps: 12 });
    await page.mouse.up();
    await expect(drawer).toBeHidden();
  },
  "drawer-select": async (page) => {
    const plan = demo(page).getByRole("combobox", { name: "Plan" });
    const drawer = page.getByRole("dialog", { name: "Choose a plan" });
    await plan.click();
    await expect(drawer.getByRole("option", { name: "Team" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(drawer).toBeHidden();
    await expect(plan).toBeFocused();
    await expect(plan).toHaveText("Business");
    await expect(demo(page).getByRole("status")).toHaveText("Plan: business");

    // The other one is a popup here and a drawer on a phone.
    const region = demo(page).getByRole("combobox", { name: /Region/ });
    await region.click();
    await page.getByRole("option", { name: "Santiago" }).click();
    await expect(region).toHaveText("Santiago");
    await page.setViewportSize({ width: 390, height: 844 });
    await region.click();
    await page
      .getByRole("dialog", { name: "Choose a region" })
      .getByRole("option", { name: "Virginia" })
      .click();
    await expect(region).toHaveText("Virginia");
  },
  pagination: async (page) => {
    await expect(demo(page).getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await demo(page).getByRole("button", { name: /next/i }).click();
    await expect(demo(page).getByRole("status")).toHaveText("Page 3 of 12");
    await demo(page).getByRole("button", { name: "Page 12" }).click();
    await expect(demo(page).getByRole("button", { name: /next/i })).toBeDisabled();
  },
  progress: async (page) => {
    const bar = demo(page).getByRole("progressbar", { name: "Uploading report" });
    await demo(page).getByRole("button", { name: "Advance" }).click();
    await expect(bar).toHaveAttribute("aria-valuenow", "80");
    await expect(bar).toContainText("80%");
    // With an outlined track, the edge of the fill goes away when there is no fill.
    await page.evaluate(() =>
      document.documentElement.style.setProperty("--progress-border-width", "3px"),
    );
    const fill = bar.locator('[data-slot="progress-indicator"]');
    await expect(fill).toHaveCSS("border-inline-end-width", "3px");
    await demo(page).getByRole("button", { name: "Advance" }).click();
    await demo(page).getByRole("button", { name: "Start over" }).click();
    await expect(bar).toHaveAttribute("aria-valuenow", "0");
    await expect(fill).toHaveCSS("border-inline-end-width", "0px");
  },
  steps: async (page) => {
    const current = demo(page)
      .getByRole("list", { name: "Create a workspace", exact: true })
      .locator('[aria-current="step"]');
    await expect(current).toContainText("Repository");
    // Forced colors erase an author's background, so every connector needs a system colour.
    await page.emulateMedia({ forcedColors: "active" });
    const colors = await demo(page)
      .locator('[data-slot="step-connector"]')
      .evaluateAll((lines) => lines.map((line) => getComputedStyle(line).backgroundColor));
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(colors.length).toBeGreaterThan(0);
    expect(colors).not.toContain(canvas);
    await page.emulateMedia({ forcedColors: null });
    await demo(page).getByRole("button", { name: "Continue" }).click();
    await expect(current).toContainText("Alerts");
    await demo(page).getByRole("button", { name: "Finish" }).click();
    await expect(current).toHaveCount(0);
  },
  popover: async (page) => {
    await demo(page).getByRole("button", { name: "Rename view" }).click();
    const popup = page.getByRole("dialog", { name: "Rename view" });
    await popup.getByRole("textbox", { name: "View name" }).fill("Backlog");
    await popup.getByRole("button", { name: "Save" }).click();
    await expect(popup).toBeHidden();
    await expect(demo(page).getByRole("status")).toHaveText("View: Backlog");
  },
  sheet: async (page) => {
    const trigger = demo(page).getByRole("button", { name: "Filters from left" });
    await trigger.click();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await expect(sheet).toHaveAttribute("data-side", "left");
    await sheet.getByRole("switch", { name: "Only my issues" }).click();
    await sheet.getByRole("button", { name: "Done" }).click();
    await expect(sheet).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(demo(page).getByRole("status")).toHaveText("Showing your issues");
  },
  switch: async (page) => {
    await demo(page).getByRole("switch", { name: "Wi-Fi" }).click();
    await expect(demo(page).getByRole("status")).toHaveText("Wi-Fi is off");
    await expect(
      demo(page).getByRole("switch", { name: "Security alerts are always on" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
  tabs: async (page) => {
    const billing = demo(page).getByRole("tab", { name: "Billing" });
    await billing.click();
    await expect(billing).toHaveAttribute("aria-selected", "true");
    await expect(demo(page).getByRole("tabpanel", { name: "Billing" })).toHaveText(
      "Cards and invoices.",
    );
  },
  tooltip: async (page) => {
    const bold = demo(page).getByRole("button", { name: "Bold" });
    await bold.hover();
    await expect(page.locator('[data-slot="tooltip-content"]')).toHaveText("Bold (Ctrl+B)");
    await bold.click();
    await expect(demo(page).getByRole("status")).toHaveText("Active: Bold");
  },
  badge: async (page) => {
    await demo(page).getByRole("link", { name: "See props" }).click();
    await expect(page).toHaveURL(/#props$/);
  },
  button: async (page) => {
    await demo(page).getByRole("button", { name: "Default" }).click();
    await expect(demo(page).getByRole("status")).toHaveText("Default button clicked 1 times");
    await expect(demo(page).getByRole("button", { name: "Disabled" })).toBeDisabled();
  },
  card: async (page) => {
    await demo(page).getByRole("button", { name: "Follow" }).click();
    await expect(demo(page).getByRole("button", { name: "Following" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  },
  checkbox: async (page) => {
    const all = demo(page).getByRole("checkbox", { name: "All notifications" });
    await expect(all).toHaveAttribute("aria-checked", "mixed");
    await all.focus();
    await page.keyboard.press("Space");
    await expect(demo(page).getByRole("checkbox", { name: "SMS" })).toBeChecked();
    await expect(all).toHaveAttribute("aria-checked", "true");
  },
  dialog: async (page) => {
    const trigger = demo(page).getByRole("button", { name: "Edit profile" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Edit profile" });
    await dialog.getByRole("textbox", { name: "Display name" }).fill("Grace");
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();
    await expect(demo(page).getByRole("status")).toHaveText("Display name: Grace");
    await trigger.click();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  },
  "dropdown-menu": async (page) => {
    const trigger = demo(page).getByRole("button", { name: "Project actions" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menu")).toBeVisible();
    await page.getByRole("menuitemcheckbox", { name: "Show grid" }).click();
    await expect(demo(page).getByRole("status")).toContainText("grid off");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await trigger.click();
    await page.getByRole("menuitem", { name: "Share" }).focus();
    await page.keyboard.press("ArrowRight");
    await page.getByRole("menuitem", { name: "Invite" }).click();
    await expect(demo(page).getByRole("status")).toContainText("Last action: invite");
  },
  empty: async (page) => {
    await demo(page).getByRole("button", { name: "Create project" }).click();
    await expect(demo(page)).toContainText("1 created");
  },
  field: async (page) => {
    await demo(page).getByRole("button", { name: "Create" }).click();
    const name = demo(page).getByRole("textbox", { name: "Workspace name" });
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAccessibleDescription(/Enter a workspace name\./);
    await name.fill("Acme");
    await demo(page).getByRole("button", { name: "Create" }).click();
    await expect(demo(page).getByRole("status")).toHaveText("Created “Acme”.");
    await expect(name).not.toHaveAttribute("aria-invalid", "true");
  },
  input: async (page) => {
    await demo(page).getByRole("textbox", { name: "Name" }).fill("Grace");
    await expect(demo(page)).toContainText("Hello, Grace.");
    await expect(demo(page).getByRole("textbox", { name: "Referral code" })).toBeDisabled();
  },
  label: async (page) => {
    await demo(page).getByText("Remember this device").click();
    await expect(demo(page).getByRole("checkbox", { name: "Remember this device" })).toBeChecked();
  },
  select: async (page) => {
    const trigger = demo(page).getByRole("combobox", { name: "Stack" });
    await trigger.click();
    await page.getByRole("option", { name: "Bun" }).click();
    await expect(demo(page).getByRole("status")).toHaveText("Selected: bun");
    await expect(trigger).toContainText("Bun");
  },
  separator: async (page) => {
    await expect(demo(page).getByRole("separator")).toHaveCount(3);
  },
  skeleton: async (page) => {
    await expect(demo(page).getByRole("status")).toHaveText("Loading");
    await demo(page).getByRole("button", { name: "Show content" }).click();
    await expect(demo(page).getByRole("status")).toContainText("Grace Hopper");
  },
  spinner: async (page) => {
    await expect(demo(page).getByRole("status", { name: "Loading projects" })).toBeVisible();
    const save = demo(page).getByRole("button", { name: "Save" });
    await save.click();
    await expect(demo(page).getByRole("button", { name: /Saving/ })).toHaveAttribute(
      "aria-busy",
      "true",
    );
  },
  table: async (page) => {
    await demo(page).getByRole("checkbox", { name: "Select INV-002" }).click();
    await expect(demo(page).getByRole("table")).toContainText("1 selected");
    await expect(demo(page).locator('tr[data-state="selected"]')).toHaveCount(1);
  },
  textarea: async (page) => {
    await demo(page).getByRole("textbox", { name: "Release note" }).fill("Fixed a bug");
    await expect(demo(page)).toContainText("11 of 120 characters");
    await expect(demo(page).getByRole("textbox", { name: "Archived note" })).toBeDisabled();
  },
  toast: async (page) => {
    await demo(page).getByRole("button", { name: "Error with action" }).click();
    const toast = page.locator('[data-slot="toast"]');
    await expect(toast).toContainText("Could not save");
    await page.keyboard.press("F6");
    await expect(page.getByRole("region", { name: "Notifications" })).toBeFocused();
    await toast.getByRole("button", { name: "Retry" }).click();
    await expect(toast.filter({ hasText: "Changes saved" })).toBeVisible();
    await demo(page).getByRole("button", { name: "Promise" }).click();
    await expect(toast.filter({ hasText: "Published" })).toBeVisible();
  },
};

for (const { name, title } of components) {
  test(`${title}: the demo responds`, async ({ page }) => {
    const errors = watchErrors(page);
    await visit(page, `/components/${name}/`);
    const check = checks[name];
    expect(check, `demos.spec.ts has no interaction for ${name}`).toBeDefined();
    await check?.(page);
    expect(errors).toEqual([]);
  });
}

/** Focusable parts of the open Combobox that sit in an `aria-hidden` subtree. */
const hiddenInsideOpenCombobox = (page: Page) =>
  page.evaluate(() => {
    const field = document
      .querySelector('[role="combobox"][aria-expanded="true"]')
      ?.closest('[data-slot="combobox-input-group"], [data-slot="combobox-chips"]');
    if (!field) return ["no open combobox"];
    return [field, ...document.querySelectorAll('[data-slot="combobox-content"]')]
      .flatMap((root) => [...root.querySelectorAll<HTMLElement>("button, input, [tabindex]")])
      .filter((element) => element.tabIndex >= 0 && element.closest('[aria-hidden="true"]'))
      .map((element) => element.outerHTML.slice(0, 80));
  });

// The states a plain page load does not show.
const openStates: Record<string, Check> = {
  "alert-dialog": async (page) => {
    await demo(page).getByRole("button", { name: "Delete project" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
  },
  combobox: async (page) => {
    await demo(page).getByRole("combobox", { name: "Country" }).click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.keyboard.press("ArrowDown");
  },
  drawer: async (page) => {
    await demo(page).getByRole("button", { name: "Notifications" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  },
  "drawer-select": async (page) => {
    await demo(page).getByRole("combobox", { name: "Plan" }).click();
    await expect(page.getByRole("listbox")).toBeVisible();
  },
  popover: async (page) => {
    await demo(page).getByRole("button", { name: "Rename view" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  },
  sheet: async (page) => {
    await demo(page).getByRole("button", { name: "Filters from right" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  },
  tooltip: async (page) => {
    await demo(page).getByRole("button", { name: "Bold" }).hover();
    await expect(page.locator('[data-slot="tooltip-content"]')).toBeVisible();
  },
  dialog: async (page) => {
    await demo(page).getByRole("button", { name: "Edit profile" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  },
  select: async (page) => {
    await demo(page).getByRole("combobox", { name: "Stack" }).click();
    await expect(page.getByRole("listbox")).toBeVisible();
  },
  "dropdown-menu": async (page) => {
    await demo(page).getByRole("button", { name: "Project actions" }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press("ArrowDown");
  },
  toast: async (page) => {
    await demo(page).getByRole("button", { name: "Success" }).click();
    await demo(page).getByRole("button", { name: "Error with action" }).click();
    await expect(page.locator('[data-slot="toast"]')).toHaveCount(2);
    await page.locator('[data-slot="toast"]').first().hover();
  },
  field: async (page) => {
    await demo(page).getByRole("button", { name: "Create" }).click();
    await expect(demo(page).getByRole("alert")).toBeVisible();
  },
};

for (const [name, open] of Object.entries(openStates)) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${name} open state is axe clean, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await visit(page, `/components/${name}/`);
      await open(page);
      // Base UI portals popups to <body>, outside <main>, by design; `region` is an
      // axe best practice about that, not a WCAG criterion. Every other rule
      // applies, except what an open Combobox causes around itself.
      if (name !== "combobox") {
        expect(await axeViolations(page, ["region"])).toEqual([]);
        return;
      }
      // Base UI hides the page around the open field from assistive tech, so axe
      // reports the hidden <h1> and the hidden focusable controls. Only controls
      // outside that field and its list may be among them.
      const violations = await axeViolations(page, ["region", "page-has-heading-one"]);
      expect(violations.filter(({ id }) => id !== "aria-hidden-focus")).toEqual([]);
      expect(await hiddenInsideOpenCombobox(page)).toEqual([]);
    });
  }
}

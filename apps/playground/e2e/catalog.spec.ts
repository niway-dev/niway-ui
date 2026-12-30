import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { backgroundColor, borderColor, setTheme } from "./helpers";

const section = (page: Page, id: string) =>
  page.locator(`section[aria-labelledby="${id}-heading"]`);

const slot = (page: Page, name: string) => page.locator(`[data-slot="${name}"]:visible`);

const chevron = (trigger: Locator) => trigger.locator('[data-slot="accordion-trigger-icon"]');

const box = async (locator: Locator) => {
  const bounds = await locator.boundingBox();
  if (bounds === null) throw new Error("not rendered");
  return bounds;
};

/** Where focus is, and whether assistive tech has been told to ignore that spot. */
const focused = (page: Page) =>
  page.evaluate(() => ({
    slot: document.activeElement?.getAttribute("data-slot"),
    hidden: document.activeElement?.closest('[aria-hidden="true"]') !== null,
  }));

const thumbOf = (control: Locator) => control.locator('[data-slot="switch-thumb"]');

const style = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

/** Waits until enter and exit transitions are over. */
async function settled(page: Page) {
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  );
}

/**
 * Base UI hides the page around an open Combobox, focusable controls included,
 * and axe reports each hidden region. Those reports are expected only for what
 * is outside the open Combobox: this keeps the ones that touch it.
 */
const insideOpenCombobox = (page: Page, selectors: string[]) =>
  page.evaluate(
    (targets) =>
      targets.filter((target) => {
        const element = document.querySelector(target);
        const box = element?.closest(
          '[data-slot="combobox-input-group"], [data-slot="combobox-chips"]',
        );
        return (
          element?.closest('[data-slot="combobox-content"]') != null ||
          box?.querySelector('[aria-expanded="true"]') != null
        );
      }),
    selectors,
  );

/** Every rule, not only serious ones; `region` fires on portaled popups by design. */
async function axeViolations(page: Page, include: string) {
  await settled(page);
  const results = await new AxeBuilder({ page })
    .include(include)
    .disableRules(["region"])
    .analyze();
  const violations = [];
  for (const violation of results.violations) {
    let nodes = violation.nodes.map((node) => node.target.join(" "));
    if (violation.id === "aria-hidden-focus") {
      const reported = violation.nodes.flatMap((node) => [
        node.target.join(" "),
        ...[...node.any, ...node.all, ...node.none].flatMap(
          (check) => check.relatedNodes?.map((related) => related.target.join(" ")) ?? [],
        ),
      ]);
      nodes = await insideOpenCombobox(page, reported);
    }
    if (nodes.length > 0) violations.push({ id: violation.id, nodes });
  }
  return violations;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("Switch toggles by keyboard, pointer and label, and moves its thumb", async ({ page }) => {
  const control = page.getByRole("switch", { name: "Push notifications" });
  const thumb = control.locator('[data-slot="switch-thumb"]');
  const off = await box(thumb);
  await control.focus();
  await page.keyboard.press("Space");
  await expect(control).toBeChecked();
  await expect(page.getByTestId("switch-state")).toHaveText("on");
  await settled(page);
  expect((await box(thumb)).x - off.x).toBe(14);
  expect(await backgroundColor(control)).toBe("rgb(24, 24, 27)");

  await page.keyboard.press("Enter");
  await expect(control).not.toBeChecked();
  await page.keyboard.press("Enter");
  await expect(control).toBeChecked();

  await section(page, "switch").getByText("Push notifications").click();
  await expect(control).not.toBeChecked();
  await control.click();
  await expect(control).toBeChecked();

  const disabled = page.getByRole("switch", { name: "Disabled switch", exact: true });
  await disabled.click({ force: true });
  await expect(disabled).not.toBeChecked();
  expect(await style(disabled, "opacity")).toBe("0.5");

  expect(await borderColor(page.getByRole("switch", { name: "Invalid switch" }))).toBe(
    "rgb(185, 28, 28)",
  );
  const small = await box(page.getByRole("switch", { name: "Small switch" }));
  expect([small.width, small.height]).toEqual([26, 16]);
});

test("Popover opens beside its trigger, takes focus, closes and returns it", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open popover" });
  await trigger.click();
  const popup = page.getByRole("dialog", { name: "Display settings" });
  await expect(popup).toBeVisible();
  await expect(popup.getByRole("textbox", { name: "View name" })).toBeFocused();
  await settled(page);
  expect((await box(popup)).y).toBeGreaterThan((await box(trigger)).y);
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await popup.getByRole("button", { name: "Done" }).click();
  await expect(popup).toBeHidden();
  await trigger.click();
  await page.mouse.click(5, 5);
  await expect(popup).toBeHidden();
});

test("Tooltip shows on hover and focus, above its trigger, and hides on Escape", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Bookmark" });
  const tooltip = page.locator('[data-slot="tooltip-content"][data-open]');
  await trigger.hover();
  await expect(tooltip).toHaveText("Bookmark this page");
  await settled(page);
  const below = await box(trigger);
  const above = await box(tooltip);
  expect(above.y + above.height).toBeLessThanOrEqual(below.y);
  // Inverted theme colours.
  expect(await backgroundColor(tooltip)).toBe("rgb(9, 9, 11)");

  await page.getByRole("button", { name: "Share" }).hover();
  await expect(tooltip).toHaveText("Share a link");
  await page.mouse.move(0, 0);
  await expect(slot(page, "tooltip-content")).toHaveCount(0);

  await trigger.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(tooltip).toHaveText("Bookmark this page");
  await page.keyboard.press("Escape");
  await expect(tooltip).toHaveCount(0);
});

test("Combobox filters, selects, clears and reports no match", async ({ page }) => {
  const input = page.getByRole("combobox", { name: "Assignee" });
  await input.click();
  const popup = slot(page, "combobox-content");
  await expect(popup).toBeVisible();
  await settled(page);
  expect((await box(popup)).width).toBe(
    (await box(slot(page, "combobox-input-group").first())).width,
  );

  await input.pressSequentially("gra");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("ArrowDown");
  const option = page.getByRole("option", { name: "Grace Hopper" });
  await expect(option).toHaveAttribute("data-highlighted", "");
  expect(await backgroundColor(option)).toBe("rgb(244, 244, 245)");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Grace Hopper");
  await expect(popup).toHaveCount(0);

  await section(page, "combobox").getByRole("button", { name: "Clear selection" }).first().click();
  await expect(input).toHaveValue("");
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);

  await section(page, "combobox").getByRole("button", { name: "Show options" }).first().click();
  const disabled = page.getByRole("option", { name: "Linus Torvalds" });
  expect(await style(disabled, "opacity")).toBe("0.5");
  await page.keyboard.press("Escape");

  await input.fill("zzz");
  await expect(slot(page, "combobox-empty")).toHaveText("No person found.");
  await expect(page.getByRole("option")).toHaveCount(0);
});

test("Tab leaves an open Combobox, which closes and unhides the page", async ({ page }) => {
  const input = page.getByRole("combobox", { name: "Assignee" });
  await input.click();
  await expect(slot(page, "combobox-content")).toBeVisible();
  // Base UI hides the rest of the page from assistive tech while the list is open.
  await expect(page.locator("header[aria-hidden]")).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(slot(page, "combobox-content")).toHaveCount(0);
  await expect(page.locator("header[aria-hidden]")).toHaveCount(0);
  expect(
    await page.evaluate(() => document.activeElement?.closest('[aria-hidden="true"]') === null),
  ).toBe(true);
});

test("Combobox keeps chips, and groups its options", async ({ page }) => {
  const chips = slot(page, "combobox-chips").first().locator('[data-slot="combobox-chip"]');
  await expect(chips).toHaveCount(1);
  const input = page.getByRole("combobox", { name: "Reviewers" });
  await input.click();
  await page.getByRole("option", { name: "Grace Hopper" }).click();
  await expect(chips).toHaveCount(2);
  // The popup is anchored to the whole chips box, not to the small input.
  await settled(page);
  expect((await box(slot(page, "combobox-content"))).width).toBe(
    (await box(slot(page, "combobox-chips").first())).width,
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Remove Ada Lovelace" }).click();
  await expect(chips).toHaveCount(1);

  await page.getByRole("combobox", { name: "Tool" }).click();
  await expect(page.getByRole("group", { name: "Runtimes" })).toBeVisible();
  await page.keyboard.press("Escape");

  const invalid = page.getByRole("combobox", { name: "Owner (invalid)" });
  expect(await borderColor(invalid)).toBe("rgb(185, 28, 28)");
  await expect(page.getByRole("combobox", { name: "Approver (disabled)" })).toBeDisabled();
});

test("Combobox chips stay invalid under hover and focus, and look disabled", async ({ page }) => {
  const combobox = section(page, "combobox");
  const boxes = combobox.locator('[data-slot="combobox-chips"]');
  const invalid = boxes.nth(1);
  const red = "rgb(185, 28, 28)";
  await expect(invalid).toHaveCSS("border-top-color", red);
  await invalid.hover();
  await expect(invalid).toHaveCSS("border-top-color", red);
  await page.getByRole("combobox", { name: "Watchers (invalid)" }).focus();
  await expect(invalid).toHaveCSS("border-top-color", red);

  const disabled = boxes.nth(2);
  expect(await style(disabled, "opacity")).toBe("0.5");
  expect(await style(disabled, "cursor")).toBe("not-allowed");
  await expect(page.getByRole("combobox", { name: "Observers (disabled)" })).toBeDisabled();
});

test("A disabled or read-only Combobox offers nothing that looks pressable", async ({ page }) => {
  const field = (label: string) =>
    section(page, "combobox").locator('[data-slot="field"]', { hasText: label });

  for (const part of ["combobox-trigger", "combobox-clear"]) {
    const button = field("Approver (disabled)").locator(`[data-slot="${part}"]`);
    await expect(button).toBeDisabled();
    await expect(button).toHaveCSS("opacity", "0.5");
    await button.hover({ force: true });
    await expect(button).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  }
  // The disabled chips box is faded once, not again on its buttons.
  await expect(
    field("Observers (disabled)").locator('[data-slot="combobox-chip-remove"]'),
  ).toHaveCSS("opacity", "1");

  await expect(field("Archivist").locator('[data-slot="combobox-clear"]')).toBeHidden();
  const auditors = field("Auditors");
  await expect(auditors.locator('[data-slot="combobox-chip"]')).toHaveText("Grace Hopper");
  await expect(auditors.locator('[data-slot="combobox-chip-remove"]')).toBeHidden();
  const background = (label: string) =>
    backgroundColor(field(label).locator('[data-slot="combobox-chips"]'));
  expect(await background("Auditors")).not.toBe(await background("Reviewers"));
  await expect(page.getByRole("button", { name: "Remove Alan Turing" })).toBeVisible();
});

test.describe("touch", () => {
  test.use({ hasTouch: true });

  const onInput = { slot: "combobox-input", hidden: false };

  test("Combobox's open button leaves focus on the input", async ({ page }) => {
    // By slot: while the list is open the button has no role in the accessibility tree.
    const open = section(page, "combobox").locator('[data-slot="combobox-trigger"]').first();
    const popup = slot(page, "combobox-content");
    await open.tap();
    await expect(popup).toBeVisible();
    expect(await focused(page)).toEqual(onInput);
    await open.tap({ force: true });
    await expect(popup).toHaveCount(0);
    expect(await focused(page)).toEqual(onInput);

    // A click with no press before it, as some assistive tech sends.
    await page.locator("body").click({ position: { x: 2, y: 2 } });
    await open.evaluate((button: HTMLElement) => button.click());
    await expect(popup).toBeVisible();
    await expect.poll(() => focused(page)).toEqual(onInput);
    await page.getByRole("option", { name: "Alan Turing" }).tap();
    await expect(popup).toHaveCount(0);
    expect(await focused(page)).toEqual(onInput);
  });

  test("Combobox's open button leaves focus on the input inside a sheet", async ({ page }) => {
    await page.getByRole("button", { name: "Sheet from right" }).tap();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await sheet.locator('[data-slot="combobox-trigger"]').tap();
    await expect(slot(page, "combobox-content")).toBeVisible();
    expect(await focused(page)).toEqual(onInput);
  });
});

test("Long unbroken text does not widen a 320px page", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const pageWidth = () => page.evaluate(() => document.documentElement.scrollWidth);
  // The chart follows the new width a frame later.
  await expect.poll(pageWidth).toBe(320);
  const before = await pageWidth();
  const long = "https://example.com/" + "a".repeat(120);
  const fill = (locator: Locator) =>
    locator.evaluate((element, text) => {
      const node = [...element.childNodes].find((child) => child.nodeType === Node.TEXT_NODE);
      if (node === undefined) throw new Error("no text");
      node.textContent = text;
    }, long);

  const chips = slot(page, "combobox-chips").first();
  const chip = chips.locator('[data-slot="combobox-chip"]');
  const alert = section(page, "alert").locator('[data-slot="alert"]').first();
  const title = section(page, "accordion").locator('[data-slot="accordion-trigger-title"]').first();
  await fill(chip);
  await fill(alert.locator('[data-slot="alert-title"]'));
  await fill(alert.locator('[data-slot="alert-description"]'));
  await fill(title);

  expect(await pageWidth()).toBe(before);
  const end = async (locator: Locator) => {
    const { x, width } = await box(locator);
    return x + width;
  };
  expect(await end(chip)).toBeLessThanOrEqual(await end(chips));
  expect((await box(chip)).height).toBeGreaterThan(24);
  for (const part of ["alert-title", "alert-description"]) {
    expect(await end(alert.locator(`[data-slot="${part}"]`))).toBeLessThanOrEqual(await end(alert));
    expect(await alert.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
      true,
    );
  }
  const trigger = section(page, "accordion").locator('[data-slot="accordion-trigger"]').first();
  expect(await end(chevron(trigger))).toBeLessThanOrEqual(await end(section(page, "accordion")));
});

test.describe("forced colors", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
  });

  test("Switch shows on, off and keyboard focus", async ({ page }) => {
    const off = page.getByRole("switch", { name: "Small switch" });
    const on = page.getByRole("switch", { name: "Small checked switch" });
    await settled(page);
    expect(await backgroundColor(on)).not.toBe(await backgroundColor(off));
    for (const control of [off, on]) {
      expect(await backgroundColor(thumbOf(control))).not.toBe(await backgroundColor(control));
    }
    await expect(off).toHaveCSS("outline-style", "none");
    await off.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(off).toBeFocused();
    await expect(off).toHaveCSS("outline-style", "solid");
  });

  test("Tabs mark the active tab, in every variant", async ({ page }) => {
    await settled(page);
    for (const [active, inactive] of [
      ["Account", "Billing"],
      ["Open", "Closed"],
      ["General", "Privacy"],
    ] as const) {
      const tab = section(page, "tabs").getByRole("tab", { name: active });
      const other = section(page, "tabs").getByRole("tab", { name: inactive });
      expect(await backgroundColor(tab), active).not.toBe(await backgroundColor(other));
      await expect(tab).not.toHaveCSS("color", await backgroundColor(tab));
    }
  });
});

test("Sheet slides in from each edge and keeps its popups above it", async ({ page }) => {
  const viewport = page.viewportSize();
  if (viewport === null) throw new Error("no viewport");
  for (const side of ["right", "left", "top", "bottom"]) {
    const trigger = page.getByRole("button", { name: `Sheet from ${side}` });
    await trigger.click();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await expect(sheet).toBeVisible();
    await expect(sheet).toHaveAttribute("data-side", side);
    await settled(page);
    const { x, y, width, height } = await box(sheet);
    if (side === "right")
      expect([x + width, y, height]).toEqual([viewport.width, 0, viewport.height]);
    if (side === "left") expect([x, y, height]).toEqual([0, 0, viewport.height]);
    if (side === "top") expect([x, y, width]).toEqual([0, 0, viewport.width]);
    if (side === "bottom")
      expect([x, y + height, width]).toEqual([0, viewport.height, viewport.width]);
    // The footer sits at the end of a full-height sheet.
    if (side === "right") {
      const footer = await box(slot(page, "sheet-footer"));
      expect(footer.y + footer.height).toBe(viewport.height);
    }
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(trigger).toBeFocused();
  }

  await page.getByRole("button", { name: "Sheet from right" }).click();
  const sheet = page.getByRole("dialog", { name: "Filters" });
  await sheet.getByRole("combobox", { name: "Status filter" }).click();
  await page.getByRole("option", { name: "Closed" }).click();
  await expect(sheet.getByRole("combobox", { name: "Status filter" })).toContainText("Closed");
  await sheet.getByRole("button", { name: "Date range" }).click();
  await page.getByRole("textbox", { name: "From" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("textbox", { name: "From" })).toBeHidden();
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: "Done" }).click();
  await expect(sheet).toBeHidden();
});

test("Alert dialog needs an answer: outside clicks do nothing", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open alert dialog" });
  await trigger.click();
  const dialog = page.getByRole("alertdialog", { name: "Delete this project?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Keep project" })).toBeFocused();
  await page.mouse.click(5, 5);
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.getByTestId("deleted")).toHaveText("0");

  await trigger.click();
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("deleted")).toHaveText("1");
});

test("Alert lays an icon out in its own column, and none without one", async ({ page }) => {
  const alerts = section(page, "alert").locator('[data-slot="alert"]');
  const icon = await box(alerts.nth(0).locator("svg"));
  const title = await box(alerts.nth(0).locator('[data-slot="alert-title"]'));
  const description = await box(alerts.nth(0).locator('[data-slot="alert-description"]'));
  expect(title.x).toBeGreaterThan(icon.x + icon.width);
  expect(description.x).toBe(title.x);

  const action = await box(alerts.nth(1).locator('[data-slot="alert-action"]'));
  expect(action.x).toBe((await box(alerts.nth(1).locator('[data-slot="alert-title"]'))).x);

  const plain = await box(alerts.nth(2).locator('[data-slot="alert-description"]'));
  expect(plain.x).toBeLessThan(title.x);
});

test("Avatar shows pictures and fallbacks, and overlaps a group", async ({ page }) => {
  const avatars = section(page, "avatar").locator('[data-slot="avatar"]');
  await expect(section(page, "avatar").getByRole("img", { name: "Grace Hopper" })).toBeVisible();
  await expect(avatars.nth(0)).toHaveText("SM");
  const sizes = await Promise.all(
    [0, 1, 2].map(async (index) => (await box(avatars.nth(index))).width),
  );
  expect(sizes).toEqual([24, 32, 40]);

  const group = section(page, "avatar").locator('[data-slot="avatar-group"] > *');
  const first = await box(group.nth(0));
  const second = await box(group.nth(1));
  expect(second.x - (first.x + first.width)).toBe(-8);
  expect(first.x).toBe(
    (await box(section(page, "avatar").locator('[data-slot="avatar-group"]'))).x,
  );
});

test("Accordion animates one section open at a time and turns its chevron", async ({ page }) => {
  const accordion = section(page, "accordion");
  const shipping = accordion.getByRole("button", { name: "How long does shipping take?" });
  const returns = accordion.getByRole("button", { name: "Can I return an order?" });
  await expect(shipping).toHaveAttribute("aria-expanded", "true");
  expect(await style(chevron(shipping), "transform")).toBe("matrix(-1, 0, 0, -1, 0, 0)");

  await returns.click();
  await expect(returns).toHaveAttribute("aria-expanded", "true");
  await expect(shipping).toHaveAttribute("aria-expanded", "false");
  await expect(accordion.getByText("Orders leave within two working days.")).toBeHidden();
  await settled(page);
  const panel = accordion.getByRole("region", { name: "Can I return an order?" });
  expect((await box(panel)).height).toBeGreaterThan(20);
  expect(await style(chevron(shipping), "transform")).toBe("matrix(1, 0, 0, 1, 0, 0)");

  await returns.focus();
  await page.keyboard.press("Enter");
  await expect(returns).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();

  const gift = accordion.getByRole("button", { name: "Gift cards (coming soon)" });
  await gift.click({ force: true });
  await expect(gift).toHaveAttribute("aria-expanded", "false");
});

test("Tabs move with arrows, select on Enter and mark the active tab", async ({ page }) => {
  const tabs = section(page, "tabs");
  const account = tabs.getByRole("tab", { name: "Account" });
  const billing = tabs.getByRole("tab", { name: "Billing" });
  await expect(account).toHaveAttribute("aria-selected", "true");
  expect(await backgroundColor(account)).toBe("rgb(255, 255, 255)");

  await account.focus();
  await page.keyboard.press("ArrowRight");
  await expect(billing).toBeFocused();
  await expect(billing).toHaveAttribute("aria-selected", "false");
  await page.keyboard.press("Enter");
  await expect(billing).toHaveAttribute("aria-selected", "true");
  await expect(tabs.getByRole("tabpanel", { name: "Billing" })).toHaveText("Cards and invoices.");

  const team = tabs.getByRole("tab", { name: "Team" });
  await team.click({ force: true });
  await expect(team).toHaveAttribute("aria-selected", "false");

  const open = tabs.getByRole("tab", { name: "Open" });
  await settled(page);
  expect(await style(open, "box-shadow")).toBe("rgb(9, 9, 11) 0px -2px 0px 0px inset");
  const general = tabs.getByRole("tab", { name: "General" });
  expect(await style(general, "box-shadow")).toBe("rgb(9, 9, 11) -2px 0px 0px 0px inset");
  const privacy = tabs.getByRole("tab", { name: "Privacy" });
  expect((await box(privacy)).y).toBeGreaterThan((await box(general)).y);
  await general.focus();
  await page.keyboard.press("ArrowDown");
  await expect(privacy).toBeFocused();
});

const openStates: Record<string, (page: Page) => Promise<unknown>> = {
  popover: (page) => page.getByRole("button", { name: "Open popover" }).click(),
  tooltip: async (page) => {
    await page.getByRole("button", { name: "Bookmark" }).hover();
    await expect(slot(page, "tooltip-content")).toBeVisible();
  },
  combobox: async (page) => {
    await page.getByRole("combobox", { name: "Assignee" }).click();
    await page.keyboard.press("ArrowDown");
  },
  "combobox with no match": async (page) => {
    await page.getByRole("combobox", { name: "Assignee" }).fill("zzz");
    await expect(slot(page, "combobox-empty")).toBeVisible();
  },
  sheet: (page) => page.getByRole("button", { name: "Sheet from right" }).click(),
  "alert dialog": (page) => page.getByRole("button", { name: "Open alert dialog" }).click(),
};

const sections = [
  "switch",
  "radio-group",
  "slider",
  "input-group",
  "popover",
  "tooltip",
  "combobox",
  "sheet",
  "alert-dialog",
  "alert",
  "avatar",
  "accordion",
  "tabs",
];

for (const theme of ["light", "dark"] as const) {
  test(`every new section is axe clean, ${theme}`, async ({ page }) => {
    await setTheme(page, theme);
    for (const id of sections) {
      expect(await axeViolations(page, `section[aria-labelledby="${id}-heading"]`), id).toEqual([]);
    }
  });

  for (const [name, open] of Object.entries(openStates)) {
    test(`open ${name} is axe clean, ${theme}`, async ({ page }) => {
      await setTheme(page, theme);
      await open(page);
      expect(await axeViolations(page, "body")).toEqual([]);
    });
  }
}

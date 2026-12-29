import { expect, test, type Page } from "@playwright/test";
import { backgroundColor, color, dialogContent } from "./helpers";

const menuContent = (page: Page) => page.locator('[data-slot="dropdown-menu-content"]:visible');

const subContent = (page: Page) => page.locator('[data-slot="dropdown-menu-sub-content"]:visible');

async function openMenu(page: Page, name = "Open menu") {
  await page.getByRole("button", { name }).click();
  const menu = menuContent(page);
  await expect(menu).toBeVisible();
  return menu;
}

async function highlightByName(
  page: Page,
  name: string,
  direction: "ArrowDown" | "ArrowUp" = "ArrowDown",
) {
  const target = page.getByRole("menuitem", { name });
  for (let press = 0; press < 15; press++) {
    if ((await target.getAttribute("data-highlighted")) !== null) return;
    await page.keyboard.press(direction);
    await page.waitForTimeout(30);
  }
  await expect(target).toHaveAttribute("data-highlighted", "");
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("trigger keeps Button styling, opens with mouse, closes on outside click and Escape, and returns focus", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Open menu" });
  await expect(trigger).toHaveAttribute("data-slot", "dropdown-menu-trigger");
  await expect(trigger).toHaveAttribute("data-variant", "outline");
  await expect(trigger).toHaveAttribute("type", "button");

  const menu = await openMenu(page);
  expect(await backgroundColor(menu)).toBe("rgb(255, 255, 255)");
  await expect(page.getByRole("menuitem", { name: "Profile" })).toBeVisible();

  await page.mouse.click(8, 300);
  await expect(menuContent(page)).toBeHidden();

  await trigger.click();
  await expect(menuContent(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menuContent(page)).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("labels name their menu groups, loose labels render, link items are not underlined and an open submenu trigger is highlighted", async ({
  page,
}) => {
  const menu = await openMenu(page);
  for (const name of ["My account", "Visibility", "Density"]) {
    await expect(page.getByRole("group", { name })).toBeVisible();
  }
  await expect(menu.getByText("Loose label")).toBeVisible();

  const link = page.getByRole("menuitem", { name: "Documentation" });
  expect(await link.evaluate((element) => element.tagName)).toBe("A");
  expect(await link.evaluate((element) => getComputedStyle(element).textDecorationLine)).toBe(
    "none",
  );

  const moreTools = page.getByRole("menuitem", { name: "More tools" });
  await moreTools.focus();
  await page.keyboard.press("ArrowRight");
  await expect(subContent(page)).toBeVisible();
  await expect(moreTools).toHaveAttribute("data-popup-open", "");
  await expect.poll(() => backgroundColor(moreTools)).toBe("rgb(244, 244, 245)");
  // The loose label inside the submenu must not take over the outer group's name.
  await expect(page.getByRole("group", { name: "My account" })).toBeVisible();
  const submenuLabel = subContent(page).getByText("Submenu label");
  await expect(submenuLabel).toBeVisible();
  expect(await submenuLabel.getAttribute("aria-hidden")).toBeNull();
});

test("keyboard opens, moves the highlight and Enter selects the highlighted item", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  const menu = menuContent(page);
  await expect(menu).toBeVisible();

  await expect.poll(() => menu.locator("[data-highlighted]").count()).toBeGreaterThan(0);
  const firstHighlighted = await menu.locator("[data-highlighted]").first().textContent();
  expect(firstHighlighted).toBeTruthy();

  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(50);
  const secondHighlighted = await menu.locator("[data-highlighted]").first().textContent();
  expect(secondHighlighted).not.toBe(firstHighlighted);

  // Move to the disabled row, verify it stays disabled-looking while highlighted.
  await highlightByName(page, "Disabled item");
  const disabled = page.getByRole("menuitem", { name: "Disabled item" });
  const disabledStyle = await disabled.evaluate((element) => {
    const computed = getComputedStyle(element);
    return { cursor: computed.cursor, opacity: computed.opacity };
  });
  expect(disabledStyle).toEqual({ cursor: "not-allowed", opacity: "0.5" });

  // Move to the destructive row and check its distinct highlighted colours.
  await highlightByName(page, "Delete");
  const deleteItem = page.getByRole("menuitem", { name: "Delete" });
  expect(await color(deleteItem)).toBe("rgb(185, 28, 28)");
  const destructiveBackground = await backgroundColor(deleteItem);
  expect(destructiveBackground).not.toBe("rgba(0, 0, 0, 0)");
  expect(destructiveBackground).not.toBe("rgb(244, 244, 245)");

  await page.keyboard.press("Enter");
  await expect(menuContent(page)).toBeHidden();
  await expect(page.getByTestId("menu-action")).toHaveText("Delete");
  await expect(trigger).toBeFocused();
});

test("a normal highlighted row uses accent colours and Enter activates Profile", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const menu = menuContent(page);
  await expect(menu).toBeVisible();
  await highlightByName(page, "Profile");
  const profile = page.getByRole("menuitem", { name: "Profile" });
  expect(await backgroundColor(profile)).toBe("rgb(244, 244, 245)");
  expect(await color(profile)).toBe("rgb(24, 24, 27)");
  await page.keyboard.press("Enter");
  await expect(menuContent(page)).toBeHidden();
  await expect(page.getByTestId("menu-action")).toHaveText("Profile");
});

test("disabled items ignore activation, checkbox and radio items toggle without closing", async ({
  page,
}) => {
  const menu = await openMenu(page);
  const disabled = page.getByRole("menuitem", { name: "Disabled item" });
  await expect(disabled).toHaveAttribute("aria-disabled", "true");
  await disabled.click({ force: true });
  await expect(menu).toBeVisible();
  await expect(page.getByTestId("menu-action")).toHaveText("none");

  const archived = page.getByRole("menuitemcheckbox", { name: "Show archived" });
  await expect(archived).toHaveAttribute("aria-checked", "true");
  await archived.click();
  await expect(archived).toHaveAttribute("aria-checked", "false");
  await expect(menu).toBeVisible();
});

test("radio items change selection and a submenu opens on hover and activates its item", async ({
  page,
}) => {
  const menu = await openMenu(page);
  const radioA = page.getByRole("menuitemradio", { name: "Compact" });
  const radioB = page.getByRole("menuitemradio", { name: "Comfortable" });
  await expect(radioB).toHaveAttribute("aria-checked", "true");
  await radioA.click();
  await expect(radioA).toHaveAttribute("aria-checked", "true");
  await expect(radioB).toHaveAttribute("aria-checked", "false");
  await expect(menu).toBeVisible();

  // Wait for the popup transition to settle before pointer hover.
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await expect.poll(() => menu.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
  const moreTools = page.getByRole("menuitem", { name: "More tools" });
  await moreTools.hover();
  await expect(subContent(page)).toBeVisible();
  const subItem = page.getByRole("menuitem", { name: "Sub tool" });
  await expect(subItem).toBeVisible();
  // The submenu scales in. A click aimed while it still moves can take the
  // pointer outside it, which closes it before the click lands.
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
  await expect
    .poll(() => subContent(page).evaluate((element) => element.getAnimations().length))
    .toBe(0);
  await subItem.click();
  await expect(page.getByTestId("menu-action")).toHaveText("Sub tool");
  await expect(menuContent(page)).toBeHidden();
});

test("a consumer maxHeight caps a long menu and keyboard highlight scrolls to the last item", async ({
  page,
}) => {
  const popup = await openMenu(page, "Open long menu");
  const layout = await popup.evaluate((element) => {
    const computed = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return {
      display: computed.display,
      maxHeight: computed.maxHeight,
      overflowY: computed.overflowY,
      height: rect.height,
      top: rect.top,
      bottom: rect.bottom,
    };
  });
  expect(layout.display).toBe("block");
  expect(layout.maxHeight).toBe("200px");
  expect(layout.overflowY).toBe("auto");
  expect(layout.height).toBeLessThanOrEqual(200.5);
  expect(layout.height).toBeGreaterThan(150);

  // No row is highlighted on mouse open; 30 ArrowDown presses reach item 30.
  for (let press = 0; press < 30; press++) await page.keyboard.press("ArrowDown");
  const last = page.getByRole("menuitem", { name: "Menu item 30" });
  await expect(last).toHaveAttribute("data-highlighted", "");
  await page.waitForTimeout(120);
  const end = await popup.evaluate((element) => {
    const listRect = element.getBoundingClientRect();
    const items = [...element.querySelectorAll('[role="menuitem"]')];
    const lastElement = items.find((item) => item.textContent === "Menu item 30");
    if (!lastElement) return null;
    const itemRect = lastElement.getBoundingClientRect();
    return {
      scrollTop: element.scrollTop,
      maxScrollTop: element.scrollHeight - element.clientHeight,
      itemTop: itemRect.top,
      itemBottom: itemRect.bottom,
      listTop: listRect.top,
      listBottom: listRect.bottom,
    };
  });
  expect(end).not.toBeNull();
  if (end) {
    expect(end.scrollTop).toBeGreaterThan(0);
    // The 4px list padding may stay below the last row; the row itself must be fully visible.
    expect(end.scrollTop).toBeGreaterThanOrEqual(end.maxScrollTop - 6);
    expect(end.itemTop).toBeGreaterThanOrEqual(end.listTop - 0.5);
    expect(end.itemBottom).toBeLessThanOrEqual(end.listBottom + 0.5);
  }
});

test("a DropdownMenu inside a Dialog takes the dialog layer and draws above it", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  const dialog = dialogContent(page);
  await expect(dialog).toBeVisible();

  await page.getByRole("button", { name: "Dialog menu" }).click();
  const menu = menuContent(page);
  await expect(menu).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => menu.locator("[data-highlighted]").count()).toBeGreaterThan(0);

  const stacking = await page.evaluate(() => {
    const content = document.querySelector('[data-slot="dialog-content"]');
    const popup = document.querySelector('[data-slot="dropdown-menu-content"]');
    const positioner = popup?.parentElement;
    if (!content || !popup || !positioner) return null;
    const rect = popup.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + 20, rect.top + 15);
    return {
      dialogZ: getComputedStyle(content).zIndex,
      positionerZ: getComputedStyle(positioner).zIndex,
      dialogPrecedesMenu: Boolean(
        content.compareDocumentPosition(positioner) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
      menuOnTop: Boolean(hit && (hit === popup || popup.contains(hit))),
    };
  });
  expect(stacking).toEqual({
    dialogZ: "60",
    positionerZ: "60",
    dialogPrecedesMenu: true,
    menuOnTop: true,
  });

  await page.getByRole("menuitem", { name: "Delete" }).click();
  await expect(menuContent(page)).toBeHidden();
  await expect(page.getByTestId("menu-action")).toHaveText("Dialog: delete");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

import { expect, test } from "@playwright/test";
import {
  backgroundColor,
  borderColor,
  color,
  dialogContent,
  frameworkSelect,
  fruitSelect,
  selectPopup,
} from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("opens with the mouse and keyboard, arrow keys move the highlight, Enter selects", async ({
  page,
}) => {
  const trigger = frameworkSelect(page);
  const popup = selectPopup(page);
  await expect(popup).toBeHidden();

  // Opens with the mouse.
  await trigger.click();
  await expect(popup).toBeVisible();
  const react = page.getByRole("option", { name: "React 19" });
  const vue = page.getByRole("option", { name: "Vue 3" });
  await expect(react).toHaveAttribute("data-highlighted");

  // Highlight is visible in computed style: --accent background, --accent-foreground text.
  expect(await backgroundColor(react)).toBe("rgb(244, 244, 245)");
  expect(await color(react)).toBe("rgb(24, 24, 27)");

  // Arrow keys move the highlight and the style follows it.
  await page.keyboard.press("ArrowDown");
  await expect(vue).toHaveAttribute("data-highlighted");
  await expect(react).not.toHaveAttribute("data-highlighted");
  expect(await backgroundColor(vue)).toBe("rgb(244, 244, 245)");
  expect(await backgroundColor(react)).toBe("rgba(0, 0, 0, 0)");

  // Enter selects and closes.
  await page.keyboard.press("Enter");
  await expect(popup).toBeHidden();
  await expect(trigger).toHaveText(/Vue 3/);

  // Opens with the keyboard: focus the trigger and press ArrowDown.
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(popup).toBeVisible();
  await expect(page.getByRole("option", { name: "Vue 3" })).toHaveAttribute("data-highlighted");
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
});

test("the selected option shows the check indicator", async ({ page }) => {
  await frameworkSelect(page).click();
  const selected = page.getByRole("option", { name: "React 19" });
  await expect(selected).toHaveAttribute("data-selected");
  const indicator = selected.locator('[data-slot="select-item-indicator"]');
  await expect(indicator).toBeVisible();
  await expect(indicator.locator("svg")).toBeVisible();
});

test("a disabled item is visibly disabled and cannot be selected", async ({ page }) => {
  const trigger = frameworkSelect(page);
  await trigger.click();
  const popup = selectPopup(page);
  const angular = page.getByRole("option", { name: "Angular (unavailable)" });
  await expect(angular).toHaveAttribute("data-disabled");
  const style = await angular.evaluate((element) => {
    const computed = getComputedStyle(element);
    return { cursor: computed.cursor, opacity: computed.opacity };
  });
  expect(style.cursor).toBe("not-allowed");
  expect(style.opacity).toBe("0.5");

  // Arrow keys move the highlight; the disabled row keeps its disabled look
  // even when the highlight reaches it (Base UI lets the highlight land there
  // but never commits it).
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Vue 3" })).toHaveAttribute("data-highlighted");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Svelte 5" })).toHaveAttribute("data-highlighted");
  await page.keyboard.press("ArrowDown");
  await expect(angular).toHaveAttribute("data-highlighted");
  const highlightedStyle = await angular.evaluate((element) => {
    const computed = getComputedStyle(element);
    return { cursor: computed.cursor, opacity: computed.opacity };
  });
  expect(highlightedStyle).toEqual({ cursor: "not-allowed", opacity: "0.5" });
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();

  // Clicking the disabled row does not select it and does not close the popup.
  // `force` because Playwright refuses to click an aria-disabled element.
  await trigger.click();
  await expect(angular).toHaveAttribute("data-disabled");
  await angular.click({ force: true });
  await expect(popup).toBeVisible();
  await expect(trigger).toHaveText(/React 19/);
});

test("scroll arrows do not cover the highlighted item in a long list", async ({ page }) => {
  await page.getByRole("combobox", { name: "Zone", exact: true }).click();
  const popup = selectPopup(page);
  await expect(popup).toBeVisible();
  const list = popup.locator('[role="listbox"]');
  expect(await list.evaluate((element) => getComputedStyle(element).scrollPaddingBlockStart)).toBe(
    "24px",
  );

  const expectClearOfArrows = async (label: string) => {
    const option = page.getByRole("option", { name: label });
    await expect(option).toHaveAttribute("data-highlighted");
    await page.waitForTimeout(120);
    const geometry = await page.evaluate((name) => {
      const optionElement = [...document.querySelectorAll('[role="option"]')].find(
        (element) => element.textContent === name,
      );
      const listElement = document.querySelector('[role="listbox"]');
      if (!optionElement || !listElement) return null;
      const optionRect = optionElement.getBoundingClientRect();
      const listRect = listElement.getBoundingClientRect();
      const up = document
        .querySelector('[data-slot="select-scroll-up-button"]')
        ?.getBoundingClientRect();
      const down = document
        .querySelector('[data-slot="select-scroll-down-button"]')
        ?.getBoundingClientRect();
      const hit = document.elementFromPoint(
        optionRect.left + optionRect.width / 2,
        optionRect.top + optionRect.height / 2,
      );
      return {
        optionTop: optionRect.top,
        optionBottom: optionRect.bottom,
        listTop: listRect.top,
        listBottom: listRect.bottom,
        upBottom: up ? up.bottom : null,
        downTop: down ? down.top : null,
        hitInsideOption: Boolean(hit && (optionElement === hit || optionElement.contains(hit))),
      };
    }, label);
    expect(geometry, label).not.toBeNull();
    if (!geometry) return;
    // The row is inside the visible list viewport...
    expect(geometry.optionTop, `${label} top inside list`).toBeGreaterThanOrEqual(
      geometry.listTop - 0.5,
    );
    expect(geometry.optionBottom, `${label} bottom inside list`).toBeLessThanOrEqual(
      geometry.listBottom + 0.5,
    );
    // ...and clear of whichever scroll arrows are showing...
    if (geometry.upBottom !== null) {
      expect(geometry.optionTop, `${label} clear of the up arrow`).toBeGreaterThanOrEqual(
        geometry.upBottom - 0.5,
      );
    }
    if (geometry.downTop !== null) {
      expect(geometry.optionBottom, `${label} clear of the down arrow`).toBeLessThanOrEqual(
        geometry.downTop + 0.5,
      );
    }
    // ...and it is what the pointer actually hits at its centre.
    expect(geometry.hitInsideOption, `${label} visible at its centre`).toBe(true);
  };

  await expectClearOfArrows("Zone 40");
  for (let press = 0; press < 6; press++) await page.keyboard.press("ArrowDown");
  await expectClearOfArrows("Zone 46");
  for (let press = 0; press < 12; press++) await page.keyboard.press("ArrowUp");
  await expectClearOfArrows("Zone 34");
});

test("invalid styling comes from data-invalid (Field.Root) and aria-invalid", async ({ page }) => {
  const fieldTrigger = page.getByRole("combobox", { name: "Invalid select (Field.Root)" });
  await expect(fieldTrigger).toHaveAttribute("data-invalid", "");
  await expect(fieldTrigger).toHaveAttribute("aria-invalid", "true");
  expect(await borderColor(fieldTrigger)).toBe("rgb(185, 28, 28)");
  const unfocusedShadow = await fieldTrigger.evaluate(
    (element) => getComputedStyle(element).boxShadow,
  );
  expect(unfocusedShadow).not.toBe("none");

  // Still invalid while the list is open (data-invalid beats data-popup-open).
  await fieldTrigger.click();
  await expect(selectPopup(page)).toBeVisible();
  await expect(fieldTrigger).toHaveAttribute("data-popup-open", "");
  expect(await borderColor(fieldTrigger)).toBe("rgb(185, 28, 28)");
  await page.keyboard.press("Escape");
  await expect(selectPopup(page)).toBeHidden();

  // An invalid trigger still shows a visible keyboard focus ring: the focused
  // invalid shadow must differ from the unfocused invalid shadow.
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });
  // Tab goes on from the trigger, so reaching it again means a lap of the page.
  let reached = false;
  for (let press = 0; press < 200; press++) {
    await page.keyboard.press("Tab");
    reached = await fieldTrigger.evaluate((element) => document.activeElement === element);
    if (reached) break;
  }
  expect(reached).toBe(true);
  // The trigger transitions box-shadow for 120 ms; read the settled value.
  await page.waitForTimeout(200);
  const focusedShadow = await fieldTrigger.evaluate(
    (element) => getComputedStyle(element).boxShadow,
  );
  expect(focusedShadow).not.toBe("none");
  expect(focusedShadow).not.toBe(unfocusedShadow);
  expect(await borderColor(fieldTrigger)).toBe("rgb(185, 28, 28)");

  const ariaTrigger = page.getByRole("combobox", { name: "Invalid select (aria-invalid)" });
  await expect(ariaTrigger).toHaveAttribute("aria-invalid", "true");
  expect(await borderColor(ariaTrigger)).toBe("rgb(185, 28, 28)");

  // A valid select keeps its normal border.
  const validTrigger = frameworkSelect(page);
  expect(await borderColor(validTrigger)).toBe("rgb(228, 228, 231)");
});

test("a consumer maxHeight caps SelectContent and the list still scrolls to the end", async ({
  page,
}) => {
  for (const name of ["Zone (maxHeight 200)", "Zone below trigger (maxHeight 200)"]) {
    await page.getByRole("combobox", { name }).click();
    const popup = selectPopup(page);
    await expect(popup).toBeVisible();
    const layout = await popup.evaluate((element) => {
      const popupRect = element.getBoundingClientRect();
      const computed = getComputedStyle(element);
      const border = parseFloat(computed.borderTopWidth);
      const listRect = element.querySelector('[role="listbox"]')?.getBoundingClientRect();
      return {
        display: computed.display,
        flexDirection: computed.flexDirection,
        maxHeight: computed.maxHeight,
        position: computed.position,
        border,
        height: popupRect.height,
        listInside:
          listRect !== undefined &&
          listRect.top >= popupRect.top + border - 0.5 &&
          listRect.bottom <= popupRect.bottom - border + 0.5,
      };
    });
    expect(layout, name).toMatchObject({
      display: "flex",
      flexDirection: "column",
      maxHeight: "200px",
      position: "relative",
      listInside: true,
    });
    expect(layout.height).toBeLessThanOrEqual(200.5);
    expect(layout.height).toBeGreaterThan(150);

    // Default is zone-40: 40 ArrowDowns reach the last item.
    for (let press = 0; press < 40; press++) await page.keyboard.press("ArrowDown");
    const last = popup.getByRole("option", { name: "Zone 80", exact: true });
    await expect(last).toHaveAttribute("data-highlighted");
    await page.waitForTimeout(150);
    const end = await page.evaluate(() => {
      const popupElement = document.querySelector('[data-slot="select-content"][data-open]');
      const list = popupElement?.querySelector('[role="listbox"]');
      const optionElement = [...(list?.querySelectorAll('[role="option"]') ?? [])].find(
        (element) => element.textContent === "Zone 80",
      );
      const upArrow = popupElement?.querySelector('[data-slot="select-scroll-up-button"]');
      if (!popupElement || !list || !optionElement) return null;
      const popupRect = popupElement.getBoundingClientRect();
      const listRect = list.getBoundingClientRect();
      const optionRect = optionElement.getBoundingClientRect();
      const border = parseFloat(getComputedStyle(popupElement).borderTopWidth);
      const upRect = upArrow?.getBoundingClientRect();
      const hit = document.elementFromPoint(
        optionRect.left + optionRect.width / 2,
        optionRect.top + optionRect.height / 2,
      );
      return {
        scrollTop: list.scrollTop,
        maxScrollTop: list.scrollHeight - list.clientHeight,
        listTop: listRect.top,
        listBottom: listRect.bottom,
        popupTop: popupRect.top,
        popupBottom: popupRect.bottom,
        border,
        optionTop: optionRect.top,
        optionBottom: optionRect.bottom,
        upTop: upRect ? upRect.top : null,
        upBottom: upRect ? upRect.bottom : null,
        hitInsideOption: Boolean(hit && (hit === optionElement || optionElement.contains(hit))),
      };
    });
    expect(end, name).not.toBeNull();
    if (end) {
      expect(end.scrollTop, `${name} reached end`).toBeGreaterThanOrEqual(end.maxScrollTop - 1);
      expect(end.listBottom, `${name} list inside border`).toBeLessThanOrEqual(
        end.popupBottom - end.border + 0.5,
      );
      expect(end.optionBottom, `${name} last option inside list`).toBeLessThanOrEqual(
        end.listBottom + 0.5,
      );
      expect(end.optionTop, `${name} last option inside list`).toBeGreaterThanOrEqual(
        end.listTop - 0.5,
      );
      expect(end.hitInsideOption, `${name} last option hit`).toBe(true);
      expect(end.upTop, `${name} up arrow top inside border`).not.toBeNull();
      if (end.upTop !== null && end.upBottom !== null) {
        expect(end.upTop).toBeGreaterThanOrEqual(end.popupTop + end.border - 0.5);
        expect(end.optionTop, `${name} clear of the up arrow`).toBeGreaterThanOrEqual(
          end.upBottom - 0.5,
        );
      }
    }

    // 79 ArrowUps return to the first item, clear of the bottom arrow.
    for (let press = 0; press < 79; press++) await page.keyboard.press("ArrowUp");
    const first = popup.getByRole("option", { name: "Zone 01", exact: true });
    await expect(first).toHaveAttribute("data-highlighted");
    await page.waitForTimeout(150);
    const top = await page.evaluate(() => {
      const popupElement = document.querySelector('[data-slot="select-content"][data-open]');
      const list = popupElement?.querySelector('[role="listbox"]');
      const optionElement = [...(list?.querySelectorAll('[role="option"]') ?? [])].find(
        (element) => element.textContent === "Zone 01",
      );
      const downArrow = popupElement?.querySelector('[data-slot="select-scroll-down-button"]');
      if (!popupElement || !list || !optionElement) return null;
      const popupRect = popupElement.getBoundingClientRect();
      const listRect = list.getBoundingClientRect();
      const optionRect = optionElement.getBoundingClientRect();
      const border = parseFloat(getComputedStyle(popupElement).borderTopWidth);
      const downRect = downArrow?.getBoundingClientRect();
      return {
        scrollTop: list.scrollTop,
        optionTop: optionRect.top,
        optionBottom: optionRect.bottom,
        listTop: listRect.top,
        popupBottom: popupRect.bottom,
        border,
        downTop: downRect ? downRect.top : null,
        downBottom: downRect ? downRect.bottom : null,
      };
    });
    expect(top, name).not.toBeNull();
    if (top) {
      expect(top.scrollTop, `${name} back at top`).toBe(0);
      expect(top.optionTop, `${name} first option inside list`).toBeGreaterThanOrEqual(
        top.listTop - 0.5,
      );
      expect(top.downTop, `${name} down arrow visible`).not.toBeNull();
      if (top.downTop !== null && top.downBottom !== null) {
        expect(top.downBottom, `${name} down arrow inside border`).toBeLessThanOrEqual(
          top.popupBottom - top.border + 0.5,
        );
        expect(top.optionBottom, `${name} clear of the down arrow`).toBeLessThanOrEqual(
          top.downTop + 0.5,
        );
      }
    }
    await page.keyboard.press("Escape");
    await expect(popup).toBeHidden();
  }
});

test("a Select inside a Dialog opens above it and selects", async ({ page }) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  const dialog = dialogContent(page);
  await expect(dialog).toBeVisible();

  await fruitSelect(page).click();
  const popup = selectPopup(page);
  await expect(popup).toBeVisible();

  // Same z-index layer as the dialog, and its portal comes after the dialog's
  // portal in the DOM, so it paints above it.
  const stacking = await page.evaluate(() => {
    const content = document.querySelector('[data-slot="dialog-content"]');
    const positioner = document.querySelector('[data-slot="select-content"]')?.parentElement;
    if (!content || !positioner) return null;
    const center = positioner.getBoundingClientRect();
    const hit = document.elementFromPoint(
      center.left + center.width / 2,
      center.top + Math.min(center.height / 2, 20),
    );
    return {
      dialogZ: getComputedStyle(content).zIndex,
      positionerZ: getComputedStyle(positioner).zIndex,
      dialogPrecedesPopup: Boolean(
        content.compareDocumentPosition(positioner) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
      popupOnTop: Boolean(hit && positioner.contains(hit)),
    };
  });
  expect(stacking).toEqual({
    dialogZ: "60",
    positionerZ: "60",
    dialogPrecedesPopup: true,
    popupOnTop: true,
  });

  const banana = page.getByRole("option", { name: "Banana" });
  await expect(banana).toHaveAttribute("data-highlighted");
  expect(await backgroundColor(banana)).toBe("rgb(244, 244, 245)");
  // Base UI highlights the selected row before it moves focus there; a key pressed
  // in between is lost, which a slow runner can hit.
  await expect(banana).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const cherry = page.getByRole("option", { name: "Cherry" });
  await expect(cherry).toHaveAttribute("data-highlighted");
  await page.keyboard.press("Enter");
  await expect(popup).toBeHidden();
  await expect(fruitSelect(page)).toHaveText(/Cherry/);
  await expect(dialog).toBeVisible();
});

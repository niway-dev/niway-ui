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

test("the selected option shows the check indicator in --primary", async ({ page }) => {
  await frameworkSelect(page).click();
  const selected = page.getByRole("option", { name: "React 19" });
  await expect(selected).toHaveAttribute("data-selected");
  const indicator = selected.locator('[data-slot="select-item-indicator"]');
  await expect(indicator).toBeVisible();
  expect(await color(indicator)).toBe("rgb(24, 24, 27)");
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
  await page.getByRole("combobox", { name: "Zone" }).click();
  const popup = selectPopup(page);
  await expect(popup).toBeVisible();
  const list = popup.locator('[role="listbox"]');
  expect(await list.evaluate((element) => getComputedStyle(element).scrollPaddingBlockStart)).toBe(
    "24px",
  );

  const expectClearOfArrows = async (label: string) => {
    const option = page.getByRole("option", { name: label });
    await expect(option).toHaveAttribute("data-highlighted");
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
  expect(await fieldTrigger.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe(
    "none",
  );

  // Still invalid while the list is open (data-invalid beats data-popup-open).
  await fieldTrigger.click();
  await expect(selectPopup(page)).toBeVisible();
  await expect(fieldTrigger).toHaveAttribute("data-popup-open", "");
  expect(await borderColor(fieldTrigger)).toBe("rgb(185, 28, 28)");
  await page.keyboard.press("Escape");
  await expect(selectPopup(page)).toBeHidden();

  const ariaTrigger = page.getByRole("combobox", { name: "Invalid select (aria-invalid)" });
  await expect(ariaTrigger).toHaveAttribute("aria-invalid", "true");
  expect(await borderColor(ariaTrigger)).toBe("rgb(185, 28, 28)");

  // A valid select keeps its normal border.
  const validTrigger = frameworkSelect(page);
  expect(await borderColor(validTrigger)).toBe("rgb(228, 228, 231)");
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
  await page.keyboard.press("ArrowDown");
  const cherry = page.getByRole("option", { name: "Cherry" });
  await expect(cherry).toHaveAttribute("data-highlighted");
  await page.keyboard.press("Enter");
  await expect(popup).toBeHidden();
  await expect(fruitSelect(page)).toHaveText(/Cherry/);
  await expect(dialog).toBeVisible();
});

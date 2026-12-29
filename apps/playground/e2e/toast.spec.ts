import { expect, test, type Page } from "@playwright/test";
import { backgroundColor, color } from "./helpers";

const toastByTitle = (page: Page, title: string) =>
  page.locator('[data-slot="toast"]').filter({ hasText: title });

const settleToasts = async (page: Page) => {
  await expect(page.locator("[data-starting-style]")).toHaveCount(0);
};

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("success toast appears with rich colours, title, description and closes from its button", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Success toast", exact: true }).click();
  const toast = toastByTitle(page, "Changes saved");
  await expect(toast).toBeVisible();
  await expect(toast).toHaveAttribute("data-type", "success");
  await settleToasts(page);
  await expect.poll(() => toast.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");

  const richLight = await backgroundColor(toast);
  // richColors tints the success toast, so it is not the plain popover white.
  expect(richLight).not.toBe("rgb(255, 255, 255)");
  expect(richLight).not.toBe("rgba(0, 0, 0, 0)");
  await expect(toast.getByText("Your profile was updated.")).toBeVisible();
  await expect(toast.locator('[data-slot="toast-icon"]')).toBeVisible();
  // Title text uses the popover foreground token, not the icon tone.
  await expect(toast.locator('[data-slot="toast-title"]')).toHaveText("Changes saved");
  expect(await color(toast.locator('[data-slot="toast-title"]'))).toBe("rgb(9, 9, 11)");

  // Base UI reveals the close button to assistive tech when the viewport expands.
  await toast.hover();
  const close = toast.getByRole("button", { name: "Close" });
  await expect(close).toBeVisible();
  await expect(close).toHaveAttribute("data-slot", "toast-close");
  await close.click();
  await expect(toast).toHaveCount(0);
});

test("error toast action runs once and closes, while preventDefault keeps it open", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Error toast with action" }).click();
  const toast = toastByTitle(page, "Could not save");
  await expect(toast).toBeVisible();
  await settleToasts(page);
  await expect(toast).toHaveAttribute("data-type", "error");
  await expect(toast.getByText("Check your connection and try again.")).toBeVisible();

  const action = toast.getByRole("button", { name: "Retry" });
  await expect(action).toHaveAttribute("data-slot", "toast-action");
  await action.click();
  await expect(page.getByTestId("toast-action-clicks")).toHaveText("1");
  await expect(toast).toHaveCount(0);

  await page.getByRole("button", { name: "Sticky toast with action" }).click();
  const sticky = toastByTitle(page, "Sticky error");
  await expect(sticky).toBeVisible();
  await settleToasts(page);
  await sticky.getByRole("button", { name: "Keep open" }).click();
  await expect(page.getByTestId("toast-action-clicks")).toHaveText("2");
  await page.waitForTimeout(200);
  await expect(sticky).toBeVisible();

  await sticky.focus();
  await page.keyboard.press("Escape");
  await expect(sticky).toHaveCount(0);
});

test("toasts over the limit are hidden instead of leaving dead buttons", async ({ page }) => {
  await page.getByRole("button", { name: "Toast limit" }).click();
  const toasts = page.locator('[data-slot="toast"]');
  await expect(toasts).toHaveCount(4);
  const limited = page.locator('[data-slot="toast"][data-limited]');
  await expect(limited).toHaveCount(1);
  await expect(limited).toHaveAttribute("inert", "");
  await expect(limited).toContainText("Overflow 1");
  const hidden = await limited.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      display: computed.display,
      height: element.getBoundingClientRect().height,
      inert: (element as HTMLElement).inert,
    };
  });
  expect(hidden).toEqual({ display: "none", height: 0, inert: true });
  await expect(limited).toBeHidden();
  await expect(page.locator('[data-slot="toast"]:visible')).toHaveCount(3);
  await expect(toastByTitle(page, "Overflow 4")).toBeVisible();
});

test("Toaster timeout Infinity keeps toasts open", async ({ page }) => {
  await page.goto("/?persistent=1");
  await page.getByRole("button", { name: "Plain toast" }).click();
  const toast = toastByTitle(page, "Copied to clipboard");
  await expect(toast).toBeVisible();
  await settleToasts(page);
  await page.waitForTimeout(800);
  await expect(toast).toBeVisible();
});

test("a toast with duration Infinity stays open", async ({ page }) => {
  await page.getByRole("button", { name: "Infinite toast" }).click();
  const toast = toastByTitle(page, "Stays open");
  await expect(toast).toBeVisible();
  await settleToasts(page);
  await page.waitForTimeout(800);
  await expect(toast).toBeVisible();
  await expect(toast).toHaveAttribute("data-type", "info");
});

test("long unbroken toast text wraps inside the viewport", async ({ page }) => {
  await page.getByRole("button", { name: "Long text toast" }).click();
  const toast = toastByTitle(page, "Long text");
  await expect(toast).toBeVisible();
  await settleToasts(page);
  const layout = await toast.evaluate((element) => {
    const description = element.querySelector('[data-slot="toast-description"]');
    const rect = element.getBoundingClientRect();
    const descriptionRect = description?.getBoundingClientRect();
    return {
      width: rect.width,
      right: rect.right,
      viewportWidth: window.innerWidth,
      overflowWrap: description ? getComputedStyle(description).overflowWrap : null,
      descriptionScrollWidth: description?.scrollWidth ?? 0,
      descriptionClientWidth: description?.clientWidth ?? 0,
      descriptionHeight: descriptionRect?.height ?? 0,
    };
  });
  expect(layout.width).toBeLessThanOrEqual(360);
  expect(layout.right).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.overflowWrap).toBe("anywhere");
  expect(layout.descriptionScrollWidth).toBeLessThanOrEqual(layout.descriptionClientWidth + 1);
  expect(layout.descriptionHeight).toBeGreaterThan(20);
});

test("toast.promise shows its loading icon while pending and the success icon after", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Promise toast" }).click();
  const loading = toastByTitle(page, "Loading data");
  await expect(loading).toBeVisible();
  await expect(loading).toHaveAttribute("data-type", "loading");
  await expect(loading.locator('[data-slot="toast-icon"] [data-slot="spinner"]')).toBeVisible();
  const loaded = toastByTitle(page, "Data loaded");
  await expect(loaded).toBeVisible();
  await expect(loaded).toHaveAttribute("data-type", "success");
  await expect(loaded.locator('[data-slot="toast-icon"] svg')).toBeVisible();
  await expect(page.locator('[data-slot="toast"]')).toHaveCount(1);
});

test("toasts fired before the Toaster mounts replay once", async ({ page }) => {
  await page.goto("/?premount=1");
  const toast = toastByTitle(page, "Queued before mount");
  await expect(toast).toBeVisible();
  await expect(page.locator('[data-slot="toast"]')).toHaveCount(1);
});

test("toast.dismiss() with no id dismisses every toast", async ({ page }) => {
  await page.getByRole("button", { name: "Success toast", exact: true }).click();
  await page.getByRole("button", { name: "Plain toast" }).click();
  await expect(page.locator('[data-slot="toast"]')).toHaveCount(2);
  await page.getByRole("button", { name: "Dismiss all toasts" }).click();
  await expect(page.locator('[data-slot="toast"]')).toHaveCount(0);
});

test("Escape on a focused toast closes it without closing an open Dialog", async ({ page }) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  const dialog = page.locator('[data-slot="dialog-content"]');
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Show toast" }).click();
  const toast = toastByTitle(page, "Dialog toast");
  await expect(toast).toBeVisible();
  await settleToasts(page);
  await toast.focus();
  expect(await toast.evaluate((element) => document.activeElement === element)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(toast).toHaveCount(0);
  await expect(dialog).toBeVisible();
});

test("plain and warning toasts render with their types and no action button", async ({ page }) => {
  await page.getByRole("button", { name: "Plain toast" }).click();
  const plain = toastByTitle(page, "Copied to clipboard");
  await expect(plain).toBeVisible();
  await expect(plain.locator('[data-slot="toast-icon"]')).toHaveCount(0);
  await expect(plain.locator('[data-slot="toast-action"]')).toHaveCount(0);

  await page.getByRole("button", { name: "Warning toast" }).click();
  const warning = toastByTitle(page, "Storage almost full");
  await expect(warning).toBeVisible();
  await expect(warning).toHaveAttribute("data-type", "warning");
  await expect(warning.locator('[data-slot="toast-icon"]')).toBeVisible();
});

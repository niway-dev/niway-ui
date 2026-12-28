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

test("error toast action runs once, and Escape on a focused toast dismisses it", async ({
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

  await toast.focus();
  await page.keyboard.press("Escape");
  await expect(toast).toHaveCount(0);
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

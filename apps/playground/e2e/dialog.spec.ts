import { expect, test } from "@playwright/test";
import { dialogContent } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("opens from the trigger, moves focus inside, traps Tab, closes on Escape and returns focus", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Open dialog" });
  const content = dialogContent(page);

  await expect(content).toBeHidden();
  await trigger.click();
  await expect(content).toBeVisible();
  await expect(page.getByRole("dialog")).toBeVisible();

  // Focus moves inside the popup.
  await expect
    .poll(() =>
      page.evaluate(() =>
        document.querySelector('[data-slot="dialog-content"]')?.contains(document.activeElement),
      ),
    )
    .toBe(true);

  // Tab is trapped: twenty presses never leave the popup.
  for (let press = 0; press < 20; press++) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() =>
      document.querySelector('[data-slot="dialog-content"]')?.contains(document.activeElement),
    );
    expect(inside, `focus left the dialog after ${press + 1} Tab presses`).toBe(true);
  }

  // Escape closes and focus returns to the trigger.
  await page.keyboard.press("Escape");
  await expect(content).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("closes on a backdrop click", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open dialog" });
  await trigger.click();
  await expect(dialogContent(page)).toBeVisible();

  // The backdrop covers the viewport; the popup is centred, so the top-left corner is backdrop.
  await page.mouse.click(8, 8);
  await expect(dialogContent(page)).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the close button, header/footer parts and DialogClose all render", async ({ page }) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  const content = dialogContent(page);
  await expect(content).toBeVisible();
  await expect(content.locator('[data-slot="dialog-header"]')).toBeVisible();
  await expect(content.locator('[data-slot="dialog-title"]')).toHaveText("Edit profile");
  await expect(content.locator('[data-slot="dialog-description"]')).toBeVisible();
  await expect(content.locator('[data-slot="dialog-footer"]')).toBeVisible();

  // The close button is a Button rendered through DialogClose's render prop:
  // Base UI's props win the merge, so it keeps the dialog-close slot and takes
  // the Button's styling and data-variant.
  const close = content.getByRole("button", { name: "Close" });
  await expect(close).toHaveAttribute("data-slot", "dialog-close");
  await expect(close).toHaveAttribute("data-variant", "ghost");
  await expect(close).toHaveAttribute("type", "button");
  await close.click();
  await expect(content).toBeHidden();
});

import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("a disabled Button rendered as a link does not navigate, fire onClick or take focus", async ({
  page,
}) => {
  const disabledLink = page.locator("a", { hasText: "Disabled link" });
  const clickCount = page.getByTestId("disabled-link-clicks");

  await expect(disabledLink).toHaveAttribute("aria-disabled", "true");
  await expect(disabledLink).not.toHaveAttribute("href");
  await expect(disabledLink).toHaveAttribute("tabindex", "-1");
  await expect(clickCount).toHaveText("0");

  const before = page.url();
  await disabledLink.click();
  await page.waitForTimeout(100);
  expect(page.url()).toBe(before);
  await expect(clickCount).toHaveText("0");

  // Keyboard: Tab from the enabled link skips the disabled one.
  const enabledLink = page.getByRole("link", { name: "Link button" });
  await enabledLink.focus();
  await page.keyboard.press("Tab");
  const focusedDisabled = await disabledLink.evaluate(
    (element) => document.activeElement === element,
  );
  expect(focusedDisabled).toBe(false);

  // The enabled link is still a normal link.
  await expect(enabledLink).toHaveAttribute("href", "#link-button-target");
  await expect(enabledLink).not.toHaveAttribute("aria-disabled");
  await enabledLink.click();
  await expect.poll(() => new URL(page.url()).hash).toBe("#link-button-target");
});

test("a disabled native Button keeps native disabled semantics", async ({ page }) => {
  const disabled = page.getByRole("button", { name: "Disabled", exact: true });
  await expect(disabled).toBeDisabled();
  await expect(disabled).not.toHaveAttribute("aria-disabled");
});

test("a disabled Button rendering a DialogTrigger component does not open the dialog", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Disabled dialog trigger" });
  await expect(trigger).toBeDisabled();
  await expect(trigger).toHaveAttribute("type", "button");
  await trigger.click({ force: true });
  await page.waitForTimeout(200);
  await expect(page.locator('[data-slot="dialog-content"]')).toBeHidden();
});

test("a Button rendering a custom component forwards type=button so it does not submit a form", async ({
  page,
}) => {
  const custom = page.getByRole("button", { name: "Custom button" });
  await expect(custom).toHaveAttribute("type", "button");
  await custom.click();
  await page.waitForTimeout(100);
  await expect(page.getByTestId("form-submits")).toHaveText("0");
  expect(new URL(page.url()).search).toBe("");
});

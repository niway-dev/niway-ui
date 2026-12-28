import { expect, test, type Locator, type Page } from "@playwright/test";
import { borderColor, tabTo } from "./helpers";

const boxShadow = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).boxShadow);

const opacity = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).opacity);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("Field invalid wires data-invalid and aria-invalid to Input, with a distinct focused ring", async ({
  page,
}) => {
  const invalid = page.getByRole("textbox", { name: "Email (invalid)" });
  await expect(invalid).toHaveAttribute("data-invalid", "");
  await expect(invalid).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Enter a valid email address.")).toHaveCount(1);

  const valid = page.getByRole("textbox", { name: "Email", exact: true });
  await expect(valid).not.toHaveAttribute("data-invalid");
  expect(await borderColor(valid)).toBe("rgb(228, 228, 231)");
  expect(await borderColor(invalid)).toBe("rgb(185, 28, 28)");

  const restingShadow = await boxShadow(invalid);
  expect(restingShadow).not.toBe("none");

  const reached = await tabTo(page, invalid);
  expect(reached).toBe(true);
  await page.waitForTimeout(200);
  const focusedShadow = await boxShadow(invalid);
  expect(focusedShadow).not.toBe("none");
  expect(focusedShadow).not.toBe(restingShadow);
  // The keyboard-focused invalid input stays destructive.
  expect(await borderColor(invalid)).toBe("rgb(185, 28, 28)");
});

test("aria-invalid styles Input like Field invalid without a Field wrapper", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Invalid by aria-invalid" });
  await expect(input).toHaveAttribute("aria-invalid", "true");
  expect(await borderColor(input)).toBe("rgb(185, 28, 28)");
  const restingShadow = await boxShadow(input);
  expect(restingShadow).not.toBe("none");

  const reached = await tabTo(page, input);
  expect(reached).toBe(true);
  await page.waitForTimeout(200);
  const focusedShadow = await boxShadow(input);
  expect(focusedShadow).not.toBe(restingShadow);
  expect(await borderColor(input)).toBe("rgb(185, 28, 28)");
});

test("a valid input gets the ring border and halo on keyboard focus", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Email", exact: true });
  expect(await boxShadow(input)).toBe("none");
  const reached = await tabTo(page, input);
  expect(reached).toBe(true);
  await page.waitForTimeout(200);
  expect(await borderColor(input)).toBe("rgb(113, 113, 122)");
  expect(await boxShadow(input)).not.toBe("none");
});

test("Input and Textarea carry disabled, read-only and placeholder styling", async ({ page }) => {
  const disabledInput = page.getByRole("textbox", { name: "Disabled input" });
  await expect(disabledInput).toBeDisabled();
  await expect(disabledInput).toHaveAttribute("data-disabled", "");
  expect(await opacity(disabledInput)).toBe("0.5");
  expect(await disabledInput.evaluate((element) => getComputedStyle(element).cursor)).toBe(
    "not-allowed",
  );

  const readonly = page.getByRole("textbox", { name: "Read-only input" });
  await expect(readonly).toHaveAttribute("readonly", "");

  const email = page.getByRole("textbox", { name: "Email", exact: true });
  const placeholderColor = await email.evaluate(
    (element) => getComputedStyle(element, "::placeholder").color,
  );
  expect(placeholderColor).toBe("rgb(82, 82, 91)");

  const disabledLabel = page.getByText("Disabled label");
  await expect(disabledLabel).toHaveAttribute("data-disabled");

  const invalidTextarea = page.getByRole("textbox", { name: "Notes (invalid)" });
  await expect(invalidTextarea).toHaveAttribute("data-invalid", "");
  await expect(invalidTextarea).toHaveAttribute("aria-invalid", "true");
  expect(await borderColor(invalidTextarea)).toBe("rgb(185, 28, 28)");
  const restingShadow = await boxShadow(invalidTextarea);
  expect(restingShadow).not.toBe("none");
  const reached = await tabTo(page, invalidTextarea);
  expect(reached).toBe(true);
  await page.waitForTimeout(200);
  expect(await boxShadow(invalidTextarea)).not.toBe(restingShadow);
  expect(await borderColor(invalidTextarea)).toBe("rgb(185, 28, 28)");

  const disabledTextarea = page.getByRole("textbox", { name: "Notes (disabled)" });
  await expect(disabledTextarea).toBeDisabled();
  expect(await opacity(disabledTextarea)).toBe("0.5");

  const validTextarea = page.getByRole("textbox", { name: "Notes", exact: true });
  await validTextarea.fill("A note");
  await expect(validTextarea).toHaveValue("A note");
});

test("Checkbox toggles with Space, shows check and indeterminate marks, and disabled ignores clicks", async ({
  page,
}) => {
  const updates = page.getByRole("checkbox", { name: "Email updates" });
  await expect(updates).toHaveAttribute("aria-checked", "false");
  await updates.focus();
  await page.keyboard.press("Space");
  await expect(updates).toHaveAttribute("aria-checked", "true");
  await expect(updates).toHaveAttribute("data-checked", "");
  await expect(updates.locator('[data-slot="checkbox-indicator"] .lucide-check')).toBeVisible();
  await page.keyboard.press("Space");
  await expect(updates).toHaveAttribute("aria-checked", "false");

  const indeterminate = page.getByRole("checkbox", { name: "Indeterminate checkbox" });
  await expect(indeterminate).toHaveAttribute("aria-checked", "mixed");
  await expect(indeterminate).toHaveAttribute("data-indeterminate", "");
  await expect(
    indeterminate.locator('[data-slot="checkbox-indicator"] .lucide-minus'),
  ).toBeVisible();

  const disabled = page.getByRole("checkbox", { name: "Disabled checkbox" });
  await expect(disabled).toHaveAttribute("data-disabled", "");
  expect(await opacity(disabled)).toBe("0.5");
  await disabled.click({ force: true });
  await expect(disabled).toHaveAttribute("aria-checked", "false");

  const disabledChecked = page.getByRole("checkbox", { name: "Disabled checked checkbox" });
  await expect(disabledChecked).toHaveAttribute("data-checked", "");
  await expect(disabledChecked).toHaveAttribute("data-disabled", "");
});

test("invalid Checkbox from Field keeps destructive state and a visible keyboard focus ring", async ({
  page,
}) => {
  const invalid = page.getByRole("checkbox", { name: "Accept terms (invalid)" });
  await expect(invalid).toHaveAttribute("data-invalid", "");
  await expect(invalid).toHaveAttribute("aria-invalid", "true");
  expect(await borderColor(invalid)).toBe("rgb(185, 28, 28)");
  const restingShadow = await boxShadow(invalid);
  expect(restingShadow).not.toBe("none");

  const reached = await tabTo(page, invalid);
  expect(reached).toBe(true);
  await page.waitForTimeout(200);
  const focusedShadow = await boxShadow(invalid);
  expect(focusedShadow).not.toBe("none");
  expect(focusedShadow).not.toBe(restingShadow);
  expect(await borderColor(invalid)).toBe("rgb(185, 28, 28)");

  const checkedInvalid = page.getByRole("checkbox", { name: "Checked invalid" });
  await expect(checkedInvalid).toHaveAttribute("data-checked", "");
  await expect(checkedInvalid).toHaveAttribute("data-invalid", "");
  expect(
    await checkedInvalid.evaluate((element) => getComputedStyle(element).backgroundColor),
  ).toBe("rgb(185, 28, 28)");

  const ariaInvalid = page.getByRole("checkbox", { name: "Invalid by aria-invalid" });
  await expect(ariaInvalid).toHaveAttribute("aria-invalid", "true");
  expect(await borderColor(ariaInvalid)).toBe("rgb(185, 28, 28)");
});

test("Checkbox is focusable by keyboard in order and Space toggles without a pointer", async ({
  page,
}: {
  page: Page;
}) => {
  const updates = page.getByRole("checkbox", { name: "Email updates" });
  const reached = await tabTo(page, updates);
  expect(reached).toBe(true);
  await page.keyboard.press("Space");
  await expect(updates).toHaveAttribute("data-checked", "");
});

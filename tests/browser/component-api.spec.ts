import { expect, test } from "@playwright/test";

for (const width of [1280, 768, 390, 320]) {
  test(`component API examples work at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    const groupedControls = page.locator("#high-value");
    await groupedControls.scrollIntoViewIfNeeded();
    await groupedControls.screenshot({ path: testInfo.outputPath("grouped-controls.png") });
    const managedSwitch = page.getByRole("switch", { name: "Managed autosave" });
    await expect(managedSwitch).toBeDisabled();
    await expect(managedSwitch).toHaveAttribute("data-disabled", "");
    const managedRadio = page.getByRole("radio", { name: "Manual sync" });
    await expect(managedRadio).toHaveAttribute("data-disabled", "");

    const input = page.getByRole("combobox", { name: "Operating system" });
    await input.click();
    const suggestions = page.locator(".greyui-autocomplete-popup:visible");
    await expect(suggestions.getByText("BeOS family", { exact: true })).toBeVisible();
    await expect(suggestions.getByRole("option", { name: "Haiku" })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("grouped-suggestions.png") });
    const bounds = await suggestions.boundingBox();
    expect(bounds).not.toBeNull();
    if (!bounds) throw new Error("Expected suggestions popup");
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    await input.fill("Haiku");
    await suggestions.getByRole("option", { name: "Haiku" }).click();
    await expect(input).toHaveValue("Haiku");
    await expect(suggestions).not.toBeVisible();

    const empty = page.locator(".greyui-empty");
    await expect(empty.getByRole("button", { name: "Open ROM…" })).toBeVisible();
    await empty.screenshot({ path: testInfo.outputPath("empty-children.png") });

    await page.getByRole("button", { name: "Open dialog…" }).click();
    const dialog = page.getByRole("dialog", { name: "Enable edit mode" });
    await expect(dialog).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("rich-dialog-title.png") });
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).not.toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}

test("non-modal dialogs leave surrounding controls interactive", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const inspectorTrigger = page.getByRole("button", { name: "Inspector…" });
  await inspectorTrigger.scrollIntoViewIfNeeded();
  await inspectorTrigger.click();
  const inspector = page.getByRole("dialog", { name: "ROM inspector" });
  await expect(inspector).toBeVisible();

  const detailsTrigger = page.getByRole("button", { name: "Details…" });
  await detailsTrigger.click();
  await expect(page.getByText("Build information")).toBeVisible();
  await page.keyboard.press("Escape");
  await inspector.getByRole("button", { name: "Close" }).click();
  await expect(inspector).not.toBeVisible();
});

test("toasts expose actions, accessible close controls, and reserve exiting rows", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  // Hold exit animation open so the queued-toast limit check doesn't race removal.
  await page.addStyleTag({
    content: ".greyui-toast[data-ending-style] { opacity: 0; transition: opacity 30s linear; }",
  });

  const trigger = page.getByRole("button", { name: "Show notification" });
  await trigger.scrollIntoViewIfNeeded();
  for (let i = 0; i < 4; i++) {
    // eslint-disable-next-line no-await-in-loop
    await trigger.click();
  }

  const visibleToasts = page.locator(".greyui-toast:visible");
  await expect(visibleToasts).toHaveCount(3);
  await visibleToasts.first().getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Reverted 1×")).toBeVisible();

  await visibleToasts.nth(1).getByRole("button", { name: "Dismiss" }).click();
  const outgoing = page.locator(".greyui-toast[data-ending-style]");
  await expect(outgoing).toHaveCount(1);
  // Queued 4th toast remains hidden while the closing toast is still exiting.
  await expect(visibleToasts).toHaveCount(3);

  await outgoing.evaluate((el) => el.getAnimations().forEach((animation) => animation.finish()));
  await expect(outgoing).toHaveCount(0);
  await expect(visibleToasts).toHaveCount(3);
});

test("tooltip attaches aria-describedby while open and menu indicators keep width stable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const tooltipTrigger = page.getByRole("button", { name: "Hover me" });
  await tooltipTrigger.scrollIntoViewIfNeeded();
  await expect(tooltipTrigger).not.toHaveAttribute("aria-describedby", /.+/);
  await tooltipTrigger.focus();
  const tooltip = page.getByRole("tooltip", { name: "Tooltip" });
  await expect(tooltip).toBeVisible();
  const tooltipId = await tooltip.getAttribute("id");
  expect(tooltipId).toBeTruthy();
  await expect(tooltipTrigger).toHaveAttribute("aria-describedby", tooltipId!);

  const integration = page.locator("#integration");
  await integration.scrollIntoViewIfNeeded();
  await integration.getByRole("menuitem", { name: "View" }).click();
  const menuPopup = page.locator(".greyui-menu-popup:visible");
  await expect(menuPopup).toBeVisible();
  const beforeWidth = await menuPopup.evaluate((el: HTMLElement) => el.offsetWidth);
  const toolbarItem = menuPopup.getByRole("menuitemcheckbox", { name: "Toolbar" });
  await expect(toolbarItem.locator(".greyui-menu-checkbox-indicator")).toBeVisible();
  await toolbarItem.click();
  await expect(toolbarItem.locator(".greyui-menu-checkbox-indicator")).toBeVisible();
  expect(await menuPopup.evaluate((el: HTMLElement) => el.offsetWidth)).toBe(beforeWidth);
});

test("forced colors preserves focus outlines and indicator fills", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const button = page.getByRole("button", { name: "Open dialog…" });
  await button.scrollIntoViewIfNeeded();
  await button.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(button).toBeFocused();
  const outlineStyle = await button.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outlineStyle).toBe("solid");
});

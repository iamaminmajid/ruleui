import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const item = (page: Page, name: string) => page.getByRole("menuitem", { name });

for (const look of ["paper", "ink"]) {
  test(`${look}: no accessibility violations with each overlay open`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/?look=${look}`);
    const check = async (selector: string) =>
      expect((await new AxeBuilder({ page }).include(selector).analyze()).violations).toEqual([]);

    await check("#feedback");
    await button(page, "Show a toast").click();
    await expect(page.getByRole("status").filter({ hasText: "Saved" })).toBeVisible();
    await check(".rui-toaster");
    await button(page, "Share").click();
    await expect(page.getByRole("group", { name: "Share" })).toBeVisible();
    await check("#overlays");
    await page.keyboard.press("Escape");
    await button(page, "Actions").focus();
    await page.keyboard.press("Enter");
    await expect(item(page, "Rename")).toBeFocused();
    await check("#overlays");
    await page.keyboard.press("End");
    await expect(item(page, "Delete")).toBeFocused();
    await check("#overlays");
    await page.keyboard.press("Escape");
    await button(page, "Run checks").focus();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await check("#overlays");
  });

  for (const width of [320, 390, 768, 1280]) {
    test(`${look}: open panels stay inside the window at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(`/?look=${look}`);
      const inside = async (selector: string) => {
        const box = (await page.locator(selector).boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(700);
      };
      for (const name of ["Share", "Actions"]) {
        await button(page, name).click();
        await expect(page.locator(".rui-popover:popover-open")).toBeVisible();
        await inside(".rui-popover:popover-open");
        await page.keyboard.press("Escape");
        await expect(page.locator(".rui-popover:popover-open")).toHaveCount(0);
      }
      await button(page, "Run checks").focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(page.getByRole("tooltip")).toBeVisible();
      await inside(".rui-tooltip:popover-open");
      await button(page, "Show a toast").click();
      await expect(page.locator(".rui-toast")).toBeVisible();
      await inside(".rui-toast");
    });
  }
}

test("popover toggles, closes every way and gives focus back", async ({ page }) => {
  await page.goto("/");
  const trigger = button(page, "Share");
  const panel = page.getByRole("group", { name: "Share" });

  await trigger.click();
  await expect(panel).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await trigger.click();
  await expect(panel).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");

  await trigger.click();
  await page.mouse.click(5, 300);
  await expect(panel).toBeHidden();

  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(button(page, "Copy link")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(panel).toBeHidden();
  await expect(button(page, "Actions")).toBeFocused();

  await trigger.click();
  await button(page, "Copy link").click();
  await expect(panel).toBeHidden();
  await expect(page.getByText("Link copied")).toBeVisible();
});

test("popover sits under its button, follows it on scroll and flips when there is no room", async ({ page }) => {
  await page.goto("/");
  const trigger = button(page, "Share");
  const panel = page.getByRole("group", { name: "Share" });
  // Distance from the button to the panel: positive below it, negative above it.
  const gap = async () => {
    const [t, p] = [(await trigger.boundingBox())!, (await panel.boundingBox())!];
    return Math.round(p.y > t.y ? p.y - (t.y + t.height) : p.y + p.height - t.y);
  };
  const putAt = (y: number) => trigger.evaluate((el, top) => scrollBy({ top: el.getBoundingClientRect().top - top, behavior: "instant" }), y);
  await putAt(200);
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect.poll(gap).toBe(10);
  await putAt(120);
  await expect.poll(gap).toBe(10);
  await putAt(page.viewportSize()!.height - 80);
  await expect.poll(gap).toBe(-10);
});

test("menu follows the keyboard", async ({ page }) => {
  await page.goto("/");
  const trigger = button(page, "Actions");
  const menu = page.getByRole("menu", { name: "File actions" });
  await expect(trigger).toHaveAttribute("aria-haspopup", "menu");

  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(item(page, "Rename")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(item(page, "Delete")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(item(page, "Rename")).toBeFocused();
  await page.keyboard.press("v");
  await expect(item(page, "View source")).toBeFocused();
  await page.keyboard.press("End");
  // A disabled item can be reached, but does nothing.
  await page.keyboard.press("Enter");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press("ArrowUp");
  await expect(item(page, "Delete")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(menu).toBeHidden();
  await expect(button(page, "Run checks")).toBeFocused();

  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(item(page, "Rename")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.getByText("Duplicated", { exact: true })).toBeVisible();
});

test("menu follows the mouse, and a dialog opened from it gives focus back to the button", async ({ page }) => {
  await page.goto("/");
  await button(page, "Actions").click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeFocused();
  await item(page, "Duplicate").hover();
  await expect(item(page, "Duplicate")).toBeFocused();
  await item(page, "Rename").click();
  const dialog = page.getByRole("dialog", { name: "Rename" });
  await expect(dialog).toBeVisible();

  // Escape closes one layer at a time.
  await button(page, "Naming help").click();
  await expect(page.getByRole("group", { name: "Naming help" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("group", { name: "Naming help" })).toBeHidden();
  await expect(dialog).toBeVisible();
  await button(page, "Keep").hover();
  await expect(page.getByRole("tooltip", { name: "Keeps the old name" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip", { name: "Keeps the old name" })).toBeHidden();
  await expect(dialog).toBeVisible();

  // A toast lands on top of the dialog: it joins the browser's top layer after it.
  await page.evaluate(() => {
    const w = window as unknown as { opened: string[] };
    w.opened = [];
    addEventListener("beforetoggle", (e) => (e as ToggleEvent).newState === "open" && w.opened.push((e.target as Element).className), true);
  });
  await button(page, "Keep").click();
  await expect(page.getByText("Name kept")).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { opened: string[] }).opened)).toEqual(["rui-toaster", "rui-cursor"]);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(button(page, "Actions")).toBeFocused();
});

test("tooltip shows on hover and keyboard focus, stays under the pointer and describes its button", async ({ page }) => {
  await page.goto("/");
  const trigger = button(page, "Run checks");
  const tip = page.locator("#overlays .rui-tooltip");
  await expect(trigger).toHaveAccessibleDescription(/all 19 checks/);
  await expect(tip).toBeHidden();
  await trigger.hover();
  await expect(tip).toBeVisible();
  await tip.hover();
  await page.waitForTimeout(300);
  await expect(tip).toBeVisible();
  await page.mouse.move(5, 5);
  await expect(tip).toBeHidden();

  await button(page, "Actions").focus();
  await page.keyboard.press("Tab");
  await expect(trigger).toBeFocused();
  await expect(tip).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("toasts go away by themselves, wait while hovered and can be dismissed", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const toasts = page.locator(".rui-toast");
  await button(page, "Show a toast").click();
  await expect(toasts).toHaveCount(1);
  await page.clock.runFor(6100);
  await expect(toasts).toHaveCount(0);

  await button(page, "Show a toast").click();
  await toasts.hover();
  await page.clock.runFor(20_000);
  await expect(toasts).toHaveCount(1);
  await page.mouse.move(5, 5);
  await page.clock.runFor(6100);
  await expect(toasts).toHaveCount(0);

  await button(page, "Show a toast").click();
  await button(page, "Dismiss").click();
  await expect(toasts).toHaveCount(0);
});

test("progress and meter report their values", async ({ page }) => {
  await page.goto("/");
  const upload = page.getByRole("progressbar", { name: "Uploading" });
  await expect(upload).toHaveAttribute("aria-valuenow", "20");
  await expect(page.getByRole("progressbar", { name: "Reading pages" })).not.toHaveAttribute("aria-valuenow");
  await expect(page.getByRole("meter", { name: "total" })).toHaveAttribute("aria-valuetext", "0.97, last run 0.94");
  await button(page, "Upload again").click();
  await expect(upload).toHaveAttribute("aria-valuenow", "100", { timeout: 30_000 });
  await expect(page.getByText("Upload finished")).toBeVisible();
});

test("reduced motion stops every animation here", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await button(page, "Show a toast").click();
  await button(page, "Share").click();
  await expect(page.getByRole("group", { name: "Share" })).toBeVisible();
  const moving = await page.evaluate(() => document.getAnimations().map((a) => ((a as CSSAnimation).effect as KeyframeEffect).target?.className));
  expect(moving).toEqual([]);
});

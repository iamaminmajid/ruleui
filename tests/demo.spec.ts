import AxeBuilder from "./axe.js";
import { expect, test } from "@playwright/test";

for (const look of ["paper", "ink"]) {
  test(`${look}: no accessibility violations, contrast included`, async ({ page }) => {
    await page.goto(`/?look=${look}`);
    await expect(page.locator("html")).toHaveAttribute("data-rui", look);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test(`${look}: no accessibility violations in the dialog`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/?look=${look}`);
    await page.getByRole("button", { name: /Ledger/ }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect((await new AxeBuilder({ page }).include("dialog").analyze()).violations).toEqual([]);
  });

  for (const width of [320, 390, 768, 1280]) {
    test(`${look}: nothing overflows at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/?look=${look}`);
      await expect(page.getByRole("heading", { name: "Rule UI." })).toBeVisible();
      // The page clips sideways overflow, so measure the components themselves.
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll("[class*='rui-']")]
          .filter((el) => !el.closest(".rui-cursor, .rui-code--raised, .rui-ticker, dialog, pre"))
          .filter((el) => el.getBoundingClientRect().right > innerWidth + 0.5)
          .map((el) => el.className));
      expect(wide).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}

test("tabs follow the arrow keys, Home and End", async ({ page }) => {
  await page.goto("/");
  const tab = (name: string) => page.getByRole("tab", { name });
  await tab("Ask").focus();
  await page.keyboard.press("ArrowRight");
  await expect(tab("Check")).toBeFocused();
  await expect(tab("Check")).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel", { name: "Check" })).toContainText("refund rules");
  await page.keyboard.press("End");
  await expect(tab("Approve")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tab("Ask")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(tab("Ask")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tabpanel", { name: "Ask" })).toBeFocused();

  await tab("Invoices").focus();
  await page.keyboard.press("ArrowDown");
  await expect(tab("Lab reports")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(tab("Invoices")).toBeFocused();
});

test("dialog opens and closes every way, and gives focus and scrolling back", async ({ page }) => {
  await page.goto("/");
  const row = page.getByRole("button", { name: /Ledger/ });
  const dialog = page.getByRole("dialog", { name: "Ledger" });
  const overflow = () => page.evaluate(() => document.documentElement.style.overflow);
  const closers = [
    () => page.keyboard.press("Escape"),
    () => page.getByRole("button", { name: "Close" }).click(),
    () => page.mouse.click(5, 5),
  ];
  for (const close of closers) {
    await row.focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    expect(await overflow()).toBe("hidden");
    await close();
    await expect(dialog).toBeHidden();
    await expect(row).toBeFocused();
    expect(await overflow()).toBe("");
  }
});

test("dragging a selection out of the dialog keeps it open", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Ledger/ }).click();
  const dialog = page.getByRole("dialog");
  const box = (await dialog.getByText("Reads invoices").boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(5, 5, { steps: 4 });
  await page.mouse.up();
  await expect(dialog).toBeVisible();
});

test("filters narrow the list", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Web app/ }).click();
  await expect(page.getByRole("button", { name: /^Web app/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /Harbour/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Ledger/ })).toHaveCount(0);
});

test("cursor follows the mouse, grows on links, rises above a dialog and goes idle", async ({ page }) => {
  await page.goto("/");
  const ring = page.locator(".rui-cursor__ring");
  const button = page.getByRole("button", { name: "Get started" });
  await button.hover();
  await expect(ring).toHaveCSS("opacity", "1");
  await expect(ring.locator("svg")).toHaveAttribute("style", /scale\(1\.7\)/);
  await expect.poll(async () => {
    const [a, b] = [await ring.boundingBox(), await button.boundingBox()];
    return Math.abs(a!.x + a!.width / 2 - (b!.x + b!.width / 2)) < 6;
  }).toBe(true);

  await page.evaluate(() => {
    const w = window as unknown as { order: string[] };
    w.order = [];
    addEventListener("toggle", (e) => w.order.push((e.target as Element).className), true);
  });
  await page.getByRole("button", { name: /Ledger/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { order: string[] }).order.at(-1))).toBe("rui-cursor");

  // The ring needs a number of frames to catch up, which takes longer on a busy machine.
  await expect.poll(() => page.evaluate(async () => {
    const real = requestAnimationFrame;
    let n = 0;
    window.requestAnimationFrame = (cb) => { n++; return real(cb); };
    await new Promise((r) => setTimeout(r, 300));
    window.requestAnimationFrame = real;
    return n;
  }), { timeout: 15_000 }).toBe(0);
});

test("reduced motion turns off movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const button = page.getByRole("button", { name: "Get started" });
  await button.hover();
  await expect(button).toHaveCSS("transform", "none");
  await page.getByRole("button", { name: /Ledger/ }).click();
  await expect(page.locator(".rui-dialog__panel")).toHaveCSS("animation-name", "none");
});

test("touch screens keep the normal cursor", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });
  await page.goto(baseURL!);
  await expect(page.getByRole("heading", { name: "Rule UI." })).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/rui-cursor-on/);
});

test("the header links to GitHub with its logo, and the footer credits Amin Majid", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("banner").getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/iamaminmajid/ruleui");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Amin Majid" }).last()).toHaveAttribute("href", "https://aminmajid.com");
});

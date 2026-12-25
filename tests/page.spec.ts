import AxeBuilder from "./axe.js";
import { expect, test } from "@playwright/test";

const LAST = "0 fields got worse since last run";

test("ticker loops without a gap, pauses on hover and is read once", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto("/");
  for (const ticker of await page.locator(".rui-ticker").all()) {
    const [first, copy] = await ticker.locator(".rui-ticker__group").all();
    const [band, a, b] = await Promise.all([ticker.locator(".rui-ticker__band"), first, copy].map((l) => l.evaluate((el) => (el as HTMLElement).offsetWidth)));
    expect(a).toBeGreaterThanOrEqual(band);
    expect(b).toBe(a);
    await expect(copy).toHaveAttribute("aria-hidden", "true");
    await ticker.hover();
    await expect(first).toHaveCSS("animation-play-state", "paused");
  }
});

test("rail follows the scroll, names its links and hides on phones", async ({ page }) => {
  await page.goto("/");
  const link = (name: string) => page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name });
  await expect(link("01 Actions")).toHaveAttribute("aria-current", "location");
  await link("03 Tabs").click();
  await expect(link("03 Tabs")).toHaveAttribute("aria-current", "location");
  // Other demo sections may follow this one, so scroll to it first.
  await link("09 Page").click();
  await expect(link("09 Page")).toHaveAttribute("aria-current", "location");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator(".rui-rail__percent")).toHaveText("100%");
  await link("02 Lists").focus();
  await page.keyboard.press("Tab");
  await expect(link("03 Tabs").locator(".rui-rail__label")).toHaveCSS("opacity", "1");
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.locator(".rui-rail")).toBeHidden();
  await expect(page.locator("body")).toHaveCSS("padding-left", "0px");
});

test("an expanded rail shows its names, makes room, and narrows on smaller windows", async ({ page }) => {
  await page.goto("/");
  const label = page.locator(".rui-rail__label").first();
  await expect(label).toHaveCSS("opacity", "1");
  await expect(page.locator("body")).toHaveCSS("padding-left", "208px");
  expect((await page.locator(".rui-rail").boundingBox())!.width).toBe(208);
  await page.setViewportSize({ width: 900, height: 800 });
  await expect(label).toHaveCSS("opacity", "0");
  await expect(page.locator("body")).toHaveCSS("padding-left", "72px");
});

test("terminal types when seen, without changing height", async ({ page }) => {
  await page.goto("/");
  const terminal = page.locator(".rui-terminal");
  const rest = terminal.locator(".rui-terminal__rest");
  await expect(rest).toContainText("ingest ./docs");
  await page.evaluate(async () => { await document.fonts.ready; }); // A late font changes the height.
  const before = (await terminal.boundingBox())!.height;
  await terminal.scrollIntoViewIfNeeded();
  await expect(rest).toHaveText("", { timeout: 15_000 });
  await expect(terminal).toContainText(LAST);
  expect((await terminal.boundingBox())!.height).toBe(before);
});

test("reduced motion stops the ticker and shows the terminal at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".rui-ticker__group").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator(".rui-ticker__group--copy").first()).toBeHidden();
  const terminal = page.locator(".rui-terminal");
  await terminal.scrollIntoViewIfNeeded();
  await expect(terminal.locator(".rui-terminal__rest")).toHaveText("", { timeout: 1000 });
  await expect(terminal).toContainText(LAST);
});

const PARTS = ".rui-rail, .rui-ticker, .rui-terminal, .rui-card, .rui-stat, .rui-outline-text";

for (const look of ["paper", "ink"]) {
  test(`${look}: page elements are accessible and fit every width`, async ({ page }) => {
    await page.goto(`/?look=${look}`);
    await expect(page.locator(".rui-rail")).toBeVisible();
    const axe = new AxeBuilder({ page });
    for (const part of PARTS.split(", ")) axe.include(part);
    expect((await axe.analyze()).violations).toEqual([]);
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      // Tickers run past the edges on purpose. Everything else has to fit.
      const wide = await page.evaluate((parts) =>
        [...document.querySelectorAll(parts)]
          .flatMap((el) => [el, ...el.querySelectorAll("*")])
          .filter((el) => !el.closest(".rui-ticker") && el.getBoundingClientRect().right > innerWidth + 0.5)
          .map((el) => `${el.className}`), PARTS);
      expect(wide, `${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}

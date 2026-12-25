import AxeBuilder from "./axe.js";
import { expect, test, type Page } from "@playwright/test";

const PARTS = [".rui-timeline", ".rui-folders", ".rui-page-head", ".rui-prose"];
const item = (page: Page, name: string) => page.locator(".rui-timeline__item").filter({ hasText: name });
/** Scrolls until the item's top is a little above the reading line. */
const read = (page: Page, name: string) =>
  item(page, name).evaluate((el) => scrollTo({ top: scrollY + el.getBoundingClientRect().top - innerHeight * 0.28 + 40, behavior: "instant" }));

test("timeline fills to the item being read and reports it", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".rui-timeline")).not.toHaveClass(/timeline--live/);
  const note = page.locator("#experience .rui-section-head__note");
  await expect(note).toHaveText("2015 – 2026");
  await read(page, "Atlas");
  await expect(item(page, "Atlas")).toHaveClass(/item--reached/);
  await expect(item(page, "Signal")).toHaveClass(/item--reached/);
  await expect(item(page, "Cedar Studio")).not.toHaveClass(/item--reached/);
  await expect(note).toHaveText("2023 – 2025");
  await expect(item(page, "Atlas").locator(".rui-timeline__media")).toHaveCSS("filter", "none");
  await expect(item(page, "Cedar Studio").locator(".rui-timeline__media")).toHaveCSS("filter", "brightness(0)");
  await page.evaluate(() => scrollTo(0, 0));
  await expect(note).toHaveText("2015 – 2026");
});

test("a timeline at the end of a page still fills", async ({ page }) => {
  await page.goto("/example.html?name=Timeline");
  await expect(page.locator(".rui-timeline__item--reached")).toHaveCount(2);
  await page.evaluate(() => { document.body.style.paddingTop = "1500px"; });
  await expect(page.locator(".rui-timeline__item--reached")).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator(".rui-timeline__item--reached")).toHaveCount(2);
});

test("reduced motion moves the timeline at once and stops the dot", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await read(page, "Atlas");
  await expect(item(page, "Atlas")).toHaveClass(/item--reached/);
  await expect(page.locator(".rui-timeline__dot")).toHaveCSS("animation-name", "none");
});

test("folders are links, and one without an href cannot be opened", async ({ page }) => {
  await page.goto("/");
  const work = page.getByRole("navigation", { name: "Work" });
  await expect(work.getByRole("link", { name: "Projects" })).toHaveAttribute("href", "#lists");
  const art = work.getByRole("link", { name: "Art" });
  await expect(art).toHaveAttribute("aria-disabled", "true");
  await expect(art).not.toHaveAttribute("href");
  await work.getByRole("link", { name: "UI library" }).focus();
  await page.keyboard.press("Tab");
  await expect(art).not.toBeFocused();
});

for (const look of ["paper", "ink"]) {
  test(`${look}: site pieces are accessible part way through the timeline, and fit every width`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/?look=${look}`);
    await read(page, "Signal");
    await expect(item(page, "Signal")).toHaveClass(/item--reached/);
    await expect(item(page, "Atlas")).not.toHaveClass(/item--reached/);
    const axe = new AxeBuilder({ page });
    for (const part of PARTS) axe.include(part);
    expect((await axe.analyze()).violations).toEqual([]);
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const outside = await page.evaluate((parts) =>
        [...document.querySelectorAll(parts)].flatMap((el) => [el, ...el.querySelectorAll("*")])
          .filter((el) => { const r = el.getBoundingClientRect(); return r.right > innerWidth + 0.5 || r.left < -0.5; })
          .map((el) => `${el.tagName} ${el.getAttribute("class")}`), PARTS.join(", "));
      expect(outside, `${width}px`).toEqual([]);
    }
  });
}

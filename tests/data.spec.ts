import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const table = (page: Page) => page.getByRole("table", { name: "Project archive" });
const names = (page: Page) => table(page).getByRole("rowheader").getByRole("button").allTextContents();

for (const look of ["paper", "ink"]) {
  for (const width of [320, 1280]) {
    test(`${look} at ${width}px: data elements are accessible and fit`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/?look=${look}`);
      await page.getByRole("button", { name: /^R10/ }).focus();
      const { violations } = await new AxeBuilder({ page }).include("#data").include("#steps").analyze();
      expect(violations).toEqual([]);
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll(":is(#data, #steps) [class*='lui-']")]
          .filter((el) => el.getBoundingClientRect().right > innerWidth + 0.5 || el.getBoundingClientRect().left < -0.5)
          .map((el) => el.className));
      expect(wide).toEqual([]);
    });
  }
}

test("table sorts both ways and keeps empty values last", async ({ page }) => {
  await page.goto("/");
  const year = table(page).getByRole("columnheader", { name: "Year" });
  await expect(year).toHaveAttribute("aria-sort", "none");
  await year.getByRole("button").click();
  await expect(year).toHaveAttribute("aria-sort", "ascending");
  expect(await names(page)).toEqual(["Beacon", "Cedar", "Atlas", "Drift"]);
  await year.getByRole("button").click();
  await expect(year).toHaveAttribute("aria-sort", "descending");
  expect(await names(page)).toEqual(["Atlas", "Cedar", "Beacon", "Drift"]);
  await table(page).getByRole("columnheader", { name: "Hours" }).getByRole("button").click();
  expect(await names(page)).toEqual(["Drift", "Beacon", "Atlas", "Cedar"]);
});

test("table rows open with a click anywhere or the keyboard", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Cedar" });
  await table(page).getByRole("cell", { name: "1,180" }).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await table(page).getByRole("button", { name: "Cedar" }).focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
});

test("table keeps its roles and sorting when stacked on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await expect(table(page).getByRole("row")).toHaveCount(5);
  await expect(table(page).getByText("Hours").nth(1)).toBeVisible();
  await table(page).getByRole("button", { name: "Hours" }).click();
  expect((await names(page))[0]).toBe("Drift");
});

test("accordion opens one at a time from the keyboard", async ({ page }) => {
  await page.goto("/");
  const first = page.getByText("Nothing to try.");
  const second = page.getByText("On your machine, unless");
  await expect(first).toBeVisible();
  await page.locator("summary", { hasText: "Where are my files" }).focus();
  await page.keyboard.press("Enter");
  await expect(second).toBeVisible();
  await expect(first).toBeHidden();
  await page.keyboard.press("Space");
  await expect(second).toBeHidden();
});

test("pagination moves, shows gaps and keeps focus at the ends", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Archive pages" });
  const texts = async () => (await nav.locator("li").allTextContents()).join(" ");
  const previous = nav.getByRole("button", { name: "Previous page" });
  expect(await texts()).toBe("1 2 3 4 5 … 12");
  await expect(previous).toHaveAttribute("aria-disabled", "true");
  await nav.getByRole("button", { name: "Page 5", exact: true }).click();
  expect(await texts()).toBe("1 … 4 5 6 … 12");
  await nav.getByRole("button", { name: "Page 12" }).click();
  expect(await texts()).toBe("1 … 8 9 10 11 12");
  await expect(nav.locator("[aria-current=page]")).toHaveText("12");
  const next = nav.getByRole("button", { name: "Next page" });
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(next).toBeFocused();
  await expect(nav.locator("[aria-current=page]")).toHaveText("12");
  await expect(page.getByRole("navigation", { name: "Linked pages" }).getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "#page-3");
});

test("steps mark what is done and what is current", async ({ page }) => {
  await page.goto("/");
  const items = page.getByRole("list", { name: "Order progress" }).getByRole("listitem");
  await expect(items.nth(0)).toContainText("(done)");
  await expect(items.nth(2)).toHaveAttribute("aria-current", "step");
  await expect(items.nth(3)).not.toContainText("(done)");
});

test("unit grid is one tab stop, and Escape closes the hint", async ({ page }) => {
  await page.goto("/");
  const grid = page.getByRole("list", { name: "First version" });
  const tip = page.locator(".lui-unit-grid__tip");
  await grid.getByRole("button").first().focus();
  await expect(tip).toContainText("Read scanned pages");
  await page.keyboard.press("ArrowRight");
  await expect(grid.getByRole("button", { name: /^R2/ })).toBeFocused();
  await page.keyboard.press("End");
  await expect(tip).toContainText("Run on one machine");
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /^R8/ })).toBeFocused();
});

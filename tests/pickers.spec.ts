import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const pickers = (page: Page) => page.locator("#pickers");
// Browsers differ on the comma after the weekday.
const day = (page: Page, name: string) => pickers(page).getByRole("button", { name: new RegExp(`^${name.replace(" ", ",? ")}$`) });
const save = async (page: Page) => {
  await pickers(page).getByRole("button", { name: "Save" }).click();
  return pickers(page).getByTestId("picked");
};

for (const look of ["paper", "ink"]) {
  test(`${look}: open pickers have no accessibility violations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/?look=${look}`);
    const scan = async () => expect((await new AxeBuilder({ page }).include("#pickers").analyze()).violations).toEqual([]);
    await pickers(page).getByRole("combobox", { name: "Country" }).click();
    await scan();
    await page.keyboard.press("Escape");
    await pickers(page).getByRole("button", { name: "Calendar" }).click();
    await expect(day(page, "Tuesday 31 March 2026")).toBeFocused();
    await scan();
  });
}

test("combobox filters, picks with the keyboard, skips disabled rows and submits", async ({ page }) => {
  await page.goto("/");
  const box = pickers(page).getByRole("combobox", { name: "Country" });
  await box.fill("er");
  await expect(pickers(page).getByRole("option")).toHaveText(["Germany", "Netherlands"]);
  await box.press("ArrowDown");
  await box.press("Enter");
  await expect(box).toHaveValue("Netherlands");
  await expect(box).toHaveAttribute("aria-expanded", "false");
  await expect(await save(page)).toHaveText("country=netherlands&start=2026-03-31");

  await box.fill("nor");
  await box.press("Enter");
  await expect(box).toHaveValue("nor");
  await box.press("Escape");
  await expect(box).toHaveValue("Netherlands");

  await box.fill("zzz");
  await expect(pickers(page).getByRole("status").filter({ hasText: "No match" })).toBeVisible();
  await box.press("Tab");
  await expect(box).toHaveValue("Netherlands");

  await box.click();
  await pickers(page).getByRole("option", { name: "Spain" }).click();
  await expect(box).toHaveValue("Spain");
  await box.fill("");
  await box.press("Tab");
  await expect(await save(page)).toHaveText("country=&start=2026-03-31");
});

test("combobox list is as wide as its box, and reset clears it", async ({ page }) => {
  await page.goto("/");
  const box = pickers(page).getByRole("combobox", { name: "Country" });
  await box.click();
  const widths = await pickers(page).locator(".lui-combobox, .lui-combobox__panel").evaluateAll((els) => els.slice(0, 2).map((el) => Math.round(el.getBoundingClientRect().width)));
  expect(widths[0]).toBe(widths[1]);
  await pickers(page).getByRole("option", { name: "Italy" }).click();
  await pickers(page).getByRole("button", { name: "Reset" }).click();
  await expect(box).toHaveValue("");
});

test("calendar moves by day, week and month, stays in range and fills the field", async ({ page }) => {
  await page.goto("/");
  const field = pickers(page).getByLabel("Start date");
  const open = () => pickers(page).getByRole("button", { name: "Calendar" }).click();
  await open();
  await expect(day(page, "Tuesday 31 March 2026")).toBeFocused();
  await page.keyboard.press("PageDown"); // 31 March has no match in April.
  await expect(day(page, "Thursday 30 April 2026")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(day(page, "Friday 1 May 2026")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(day(page, "Monday 27 April 2026")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(field).toHaveValue("2026-04-20");
  await expect(pickers(page).getByRole("button", { name: "Calendar" })).toBeFocused();
  await expect(await save(page)).toHaveText("country=&start=2026-04-20");

  await open();
  await pickers(page).getByRole("button", { name: "Previous month" }).click();
  await expect(day(page, "Wednesday 4 March 2026")).toBeDisabled();
  await expect(pickers(page).getByRole("button", { name: "Previous month" })).toHaveAttribute("aria-disabled", "true");
  await day(page, "Thursday 5 March 2026").click();
  await expect(field).toHaveValue("2026-03-05");
});

test("drawer fills the side, and Escape closes the list before the drawer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await pickers(page).getByRole("button", { name: "Open drawer" }).click();
  const drawer = page.getByRole("dialog", { name: "Filters" });
  const { width, height } = page.viewportSize()!;
  const box = (await drawer.boundingBox())!;
  expect([Math.round(box.x + box.width), Math.round(box.height)]).toEqual([width, height]);
  await drawer.getByRole("combobox").click();
  await expect(drawer.getByRole("option", { name: "Germany" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer.getByRole("option", { name: "Germany" })).toBeHidden();
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
});

test("pickers fit on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  for (const open of [pickers(page).getByRole("combobox", { name: "Country" }), pickers(page).getByRole("button", { name: "Calendar" })]) {
    await open.click();
    const box = (await pickers(page).locator(".lui-popover:popover-open").boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await page.keyboard.press("Escape");
  }
});

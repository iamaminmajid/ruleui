import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const section = (page: Page) => page.locator("#choices");
const formData = (page: Page) =>
  section(page).locator("form").evaluate((f) => [...new FormData(f as HTMLFormElement)].map(([k, v]) => `${k}=${v}`));

for (const look of ["paper", "ink"]) {
  test(`${look}: choices have no accessibility violations and fit every width`, async ({ page }) => {
    await page.goto(`/?look=${look}`);
    await expect(page.locator("html")).toHaveAttribute("data-rui", look);
    expect((await new AxeBuilder({ page }).include("#choices").analyze()).violations).toEqual([]);
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const wide = await section(page).evaluate((s) =>
        [...s.querySelectorAll("[class*='rui-']")].filter((el) => el.getBoundingClientRect().right > innerWidth + 0.5).map((el) => el.className));
      expect(wide, `at ${width}px`).toEqual([]);
    }
  });
}

test("checkbox: text toggles it, Space toggles it, and a group box can be partly on", async ({ page }) => {
  await page.goto("/");
  const all = page.getByRole("checkbox", { name: "All fields" });
  const partly = () => all.evaluate((el) => (el as HTMLInputElement).indeterminate);
  expect(await partly()).toBe(true);
  await all.click();
  await expect(page.getByRole("checkbox", { name: "Total" })).toBeChecked();
  expect(await partly()).toBe(false);
  await section(page).getByText("Total", { exact: true }).click();
  expect(await partly()).toBe(true);

  const terms = page.getByRole("checkbox", { name: "Accept the terms", exact: true });
  await expect(terms).toHaveAccessibleDescription("Needed before the first import.");
  await terms.focus();
  await page.keyboard.press("Space");
  await expect(terms).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Locked" })).toBeDisabled();
});

test("switch: Space turns it on and off", async ({ page }) => {
  await page.goto("/");
  const cite = page.getByRole("switch", { name: "Cite every answer" });
  await expect(cite).toBeChecked();
  await cite.focus();
  await page.keyboard.press("Space");
  await expect(cite).not.toBeChecked();
  await section(page).getByText("Email me").click();
  await expect(page.getByRole("switch", { name: "Email me", exact: true })).toBeChecked();
});

test("radio group: one tab stop, and arrows move the choice past disabled ones", async ({ page }) => {
  await page.goto("/");
  const group = page.getByRole("radiogroup", { name: "Approval" });
  const radio = (name: string) => group.getByRole("radio", { name, exact: true });
  await radio("Ask a person first").focus();
  await page.keyboard.press("ArrowDown");
  await expect(radio("Only draft")).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(radio("Send on its own")).toBeChecked();
  await expect(radio("Send on its own")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(group.locator(":focus")).toHaveCount(0);
});

test("range: keys move it, the fill follows, and two handles never cross", async ({ page }) => {
  await page.goto("/");
  const one = page.getByRole("slider", { name: "Confidence" });
  await expect(one).toHaveAttribute("aria-valuetext", "80%");
  await one.focus();
  await page.keyboard.press("ArrowRight");
  await expect(one).toHaveValue("81");
  await expect(section(page).getByText("81%")).toBeVisible();
  await page.keyboard.press("End");
  await expect(one).toHaveValue("100");

  const years = page.getByRole("group", { name: "Years" });
  const from = years.getByRole("slider", { name: "From" });
  const to = years.getByRole("slider", { name: "To" });
  await from.focus();
  await page.keyboard.press("End");
  await expect(from).toHaveValue("2024");
  await expect(to).toHaveValue("2024");

  // Both at the far end: the low handle can still be dragged back.
  await to.focus();
  await page.keyboard.press("End");
  await from.focus();
  await page.keyboard.press("End");
  await expect(from).toHaveValue("2026");
  const box = (await from.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width - 11, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 11, y, { steps: 5 });
  await page.mouse.up();
  await expect(from).toHaveValue("2015");
  await expect(to).toHaveValue("2026");
  const fill = (await years.locator(".rui-range__fill").boundingBox())!;
  expect(Math.abs(fill.x - (box.x + 11))).toBeLessThan(1);
  expect(Math.abs(fill.x + fill.width - (box.x + box.width - 11))).toBeLessThan(1);
});

test("a form sends the values, and reset puts them back", async ({ page }) => {
  await page.goto("/");
  const start = ["cite=on", "confidence=80", "years=2019", "years=2024", "stage=parse"];
  expect((await formData(page)).filter((s) => !s.startsWith("_") && !s.startsWith("«") && !s.startsWith(":"))).toEqual(start);
  await page.getByRole("slider", { name: "Confidence" }).fill("40");
  await page.getByRole("switch", { name: "Cite every answer" }).click();
  await page.getByRole("radio", { name: "index" }).click();
  await page.getByRole("button", { name: "Reset choices" }).click();
  await expect(section(page).getByText("80%")).toBeVisible();
  await expect(page.getByRole("slider", { name: "Confidence" })).toHaveValue("80");
  await expect(page.getByRole("switch", { name: "Cite every answer" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "parse" })).toBeChecked();
});

test("focus is visible, and reduced motion stops the switch sliding", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const cite = page.getByRole("switch", { name: "Cite every answer" });
  await page.getByRole("checkbox", { name: "Accept the terms" }).focus();
  await page.keyboard.press("Tab");
  await expect(cite).toBeFocused();
  await expect(cite).toHaveCSS("outline-width", "2px");
  expect(await cite.evaluate((el) => getComputedStyle(el, "::before").transitionDuration)).toBe("0s");
});

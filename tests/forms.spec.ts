import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Other sections have labels and buttons of their own.
const forms = (page: Page) => page.locator("#forms");

for (const look of ["paper", "ink"]) {
  test(`${look}: forms have no accessibility violations`, async ({ page }) => {
    await page.goto(`/?look=${look}`);
    await expect(page.locator("#forms")).toBeVisible();
    expect((await new AxeBuilder({ page }).include("#forms").analyze()).violations).toEqual([]);
  });
}

test("label, hint and error belong to the control", async ({ page }) => {
  await page.goto("/");
  const email = forms(page).getByLabel("Email");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(/Add the part after the @/);
  await email.fill("amin@example.com");
  await expect(email).not.toHaveAttribute("aria-invalid");
  await expect(forms(page).getByLabel("Website")).toHaveAccessibleDescription("Without the https part.");
  await expect(forms(page).getByLabel("Name")).toHaveAttribute("required", "");
  await expect(forms(page).getByLabel("Plan")).toBeDisabled();
});

test("choice controls take their name, hint and error from a Field", async ({ page }) => {
  await page.goto("/");
  const delivery = forms(page).getByRole("radiogroup", { name: "Delivery" });
  await expect(delivery).toHaveAttribute("aria-required", "true");
  await expect(delivery).toHaveAccessibleDescription(/Pick one/);
  await expect(forms(page).getByRole("group", { name: "Budget" })).toBeVisible();
  await expect(forms(page).getByRole("slider", { name: "Minimum" })).toHaveAccessibleDescription("In euros.");
  await expect(forms(page).getByRole("slider", { name: "Discount" })).toHaveValue("10");
  await forms(page).getByText("Terms").click();
  await expect(forms(page).getByRole("checkbox", { name: "Terms" })).toBeChecked();
});

test("number buttons and keys step, stop at the limits and update React", async ({ page }) => {
  await page.goto("/");
  const seats = forms(page).getByLabel("Seats");
  const more = forms(page).getByRole("button", { name: "Increase" });
  for (const n of ["3", "4", "4"]) {
    await more.click();
    await expect(seats).toHaveValue(n);
  }
  await seats.press("ArrowDown");
  await expect(seats).toHaveValue("3");
  await forms(page).getByRole("button", { name: "Decrease" }).click();
  await expect(seats).toHaveValue("2");
});

test("files can be chosen, dropped, refused and cleared", async ({ page }) => {
  await page.goto("/");
  const input = forms(page).locator('input[type="file"]');
  const chosen = forms(page).locator(".lui-file__list");
  await input.setInputFiles({ name: "one.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(2500) });
  await expect(chosen).toHaveText("one.pdf3 kB");

  const drop = (files: [string, string][]) => forms(page).locator(".lui-file__drop").evaluate((el, files) => {
    const dataTransfer = new DataTransfer();
    for (const [name, type] of files) dataTransfer.items.add(new File(["x"], name, { type }));
    el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }));
  }, files);
  await drop([["notes.txt", "text/plain"]]);
  await expect(chosen).toContainText("one.pdf");
  await drop([["scan.png", "image/png"], ["two.pdf", "application/pdf"]]);
  await expect(chosen).toHaveText("scan.png1 B");
  expect(await input.evaluate((el: HTMLInputElement) => el.files![0].name)).toBe("scan.png");

  await forms(page).getByRole("button", { name: "Clear", exact: true }).click();
  await expect(chosen).toHaveCount(0);
  await expect(input).toBeFocused();
});

test("the form submits native values and resets", async ({ page }) => {
  await page.goto("/");
  await forms(page).getByLabel("Email").fill("a@b.co");
  const send = forms(page).getByRole("button", { name: "Send" });
  await send.click();
  await expect(forms(page).getByTestId("sent")).toBeEmpty(); // Name is required.
  await forms(page).getByLabel("Name").fill("Amin");
  await forms(page).getByLabel("Link").check();
  await forms(page).getByLabel("Pack", { exact: true }).selectOption("own");
  await forms(page).getByLabel("Message").fill("Hi");
  await forms(page).locator('input[type="file"]').setInputFiles({ name: "one.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") });
  await send.click();
  await expect(forms(page).getByTestId("sent")).toHaveText("name=Amin&email=a@b.co&site=&pack=own&seats=2&delivery=link&budget=20&budget=60&discount=10&message=Hi&contract=one.pdf");
  await forms(page).getByRole("button", { name: "Clear form" }).click();
  await expect(forms(page).getByLabel("Name")).toHaveValue("");
  await expect(forms(page).locator(".lui-file__list")).toHaveCount(0);
});

for (const width of [320, 390]) {
  test(`forms fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await forms(page).locator('input[type="file"]').setInputFiles({ name: `${"long-name-".repeat(12)}.pdf`, mimeType: "application/pdf", buffer: Buffer.from("x") });
    const wide = await page.locator("#forms *").evaluateAll((els) => els.filter((el) => el.getBoundingClientRect().right > innerWidth + 0.5 && !el.matches(".lui-file__name")).map((el) => el.className));
    expect(wide).toEqual([]);
  });
}

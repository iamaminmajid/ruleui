import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readdirSync } from "node:fs";

// The docs hand these to people and coding tools, so each one has to run cleanly as written.
for (const file of readdirSync("docs/examples")) {
  const name = file.replace(".tsx", "");
  test(`${name} example runs without errors or accessibility violations`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errors.push(m.text()); });
    await page.goto(`/example.html?name=${name}`);
    await expect(page.locator("#root > *").first()).toBeAttached({ timeout: 30_000 }); // The first page waits for Vite to start up.
    // An example is a piece of a page, so rules about whole pages do not apply.
    const { violations } = await new AxeBuilder({ page }).disableRules(["page-has-heading-one", "region", "landmark-banner-is-top-level", "landmark-contentinfo-is-top-level"]).analyze();
    expect(violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}

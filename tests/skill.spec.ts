import { expect, test } from "@playwright/test";

const COMMANDS = [
  { place: "#top", name: "install command", code: "npm install ruleui && npx skills add iamaminmajid/ruleui" },
  { place: "#skill", name: "skill command", code: "npx skills add iamaminmajid/ruleui" },
];

for (const { place, name, code } of COMMANDS) {
  test(`the ${name} is shown and can be copied`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await expect(page.locator(place).getByText(code, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: `Copy ${name}` }).click();
    await expect(page.getByText("Command copied")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
  });
}

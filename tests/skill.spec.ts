import { expect, test } from "@playwright/test";

test("the skill commands follow the tab and can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const section = page.locator("#skill");
  await expect(section.getByText(".claude/skills").first()).toBeVisible();
  await section.getByRole("tab", { name: "Cursor and Codex" }).click();
  await section.getByRole("button", { name: "Copy commands" }).click();
  await expect(page.getByText("Commands copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "npm install ruleui\nmkdir -p .agents/skills\ncp -R node_modules/ruleui/skills/ruleui .agents/skills/",
  );
});

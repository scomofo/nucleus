import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.argv[2];
if (!base) throw new Error("Pass the running application's base URL.");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("nucleus-progress", JSON.stringify({ state: { read: ["atom"], quizBest: {} }, version: 0 }));
  });
  await page.goto(new URL("/learn/atom", base).href);
  await page.locator("article").getByText("Complete", { exact: true }).waitFor();
  await page.getByRole("tab", { name: "Quiz" }).click();
  await page.getByRole("tabpanel").getByRole("radio").first().waitFor();
  for (const question of await page.getByRole("tabpanel").locator("fieldset").all()) {
    await question.getByRole("radio").first().check();
  }
  await page.getByRole("button", { name: "Check answers" }).click();
  await page.getByRole("button", { name: "Try again" }).waitFor();
  await page.locator('article nav a[href="/learn/radioactivity"]').click();
  await page.waitForURL("**/learn/radioactivity");
  assert.equal(await page.getByRole("tab", { name: "Read" }).getAttribute("aria-selected"), "true");
  await page.getByRole("tab", { name: "Quiz" }).click();
  assert.equal(await page.getByRole("radio", { checked: true }).count(), 0);
  assert.equal(await page.getByRole("button", { name: "Check answers" }).isDisabled(), true);
} finally {
  await browser.close();
}

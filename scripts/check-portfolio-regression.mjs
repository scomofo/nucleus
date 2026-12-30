import assert from "node:assert/strict";
import { chromium } from "playwright";
import { checkedUrl } from "./browser-guard.mjs";

const base = checkedUrl(process.argv[2] ?? "http://127.0.0.1:8080");
const browser = await chromium.launch();
const errors = [];
const button = (page, name) => page.getByRole("button", { name, exact: true });
const tab = (page, name) => page.getByRole("tab", { name, exact: true });

async function lessonRegression(page) {
  // Wait for hydration by checking the stored completion marker before clicking.
  await page.goto(new URL("/learn/atom", base).href);
  await page.locator("article").getByText("Complete", { exact: true }).waitFor();
  await tab(page, "Quiz").click();
  await page.getByRole("tabpanel").getByRole("radio").first().waitFor();
  for (const question of await page.getByRole("tabpanel").locator("fieldset").all()) {
    await question.getByRole("radio").first().check();
  }
  await button(page, "Check answers").click();
  await button(page, "Try again").waitFor();
  await page.locator('article nav a[href="/learn/radioactivity"]').click();
  await page.waitForURL("**/learn/radioactivity");
  assert.equal(await tab(page, "Read").getAttribute("aria-selected"), "true");
  await tab(page, "Quiz").click();
  assert.equal(await page.getByRole("radio", { checked: true }).count(), 0);
  assert.equal(await button(page, "Check answers").isDisabled(), true);

  await tab(page, "Read").click();
  await button(page, "Mark as read").click();
  await page.getByRole("navigation", { name: "Main" }).getByText("Course").click();
  const resume = page.getByRole("link", { name: "Continue course" });
  await resume.waitFor();
  assert.equal(await resume.getAttribute("href"), "/learn/fission");
  await page.reload();
  await button(page, "My progress, 25% complete").click();
  await button(page, "Reset progress").click();
  await button(page, "Cancel").click();
  await page.getByText("2 of 8 lessons complete").waitFor();
  await button(page, "Reset progress").click();
  await button(page, "Clear progress").click();
  await page.getByText("0 of 8 lessons complete").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Start course" }).waitFor();
}

async function mobileRegression(page) {
  await page.getByRole("link", { name: "Start course" }).click();
  await tab(page, "Quiz").click();
  const fields = page.getByRole("tabpanel").locator("fieldset");
  // Three correct answers should suffice even without a separate read marker.
  for (const [i, pick] of [1, 2, 0, 0].entries()) {
    await fields.nth(i).getByRole("radio").nth(pick).check();
  }
  await button(page, "Check answers").click();
  await page.getByText("3 of 4 correct · 75%").waitFor();
  await button(page, "My progress, 13% complete").waitFor();
  await tab(page, "Lab").click();
  await button(page, "Fe-56").click();
  await page.getByRole("link", { name: "Open in Labs" }).click();
  await page.waitForURL(
    (url) =>
      url.pathname === "/labs" &&
      url.searchParams.get("z") === "26" &&
      url.searchParams.get("n") === "30",
  );
  await page.getByText("Iron-56", { exact: true }).waitFor();
  await page.reload();
  await button(page, "My progress, 13% complete").waitFor();
  assert.equal(await button(page, "Fe-56").getAttribute("aria-pressed"), "true");
  await button(page, "Open menu").click();
  await page.getByRole("link", { name: "Glossary" }).click();
  await page.getByRole("searchbox").fill("U3O8");
  await page.getByText("Yellowcake", { exact: true }).waitFor();
  await page.getByText("1 term", { exact: true }).waitFor();
  await button(page, "Open menu").click();
  await page.getByRole("link", { name: "Compare", exact: true }).click();
  await button(page, "Capacity factor").click();
  await page.locator('th[aria-sort="ascending"]').waitFor();
  assert.equal(await page.getByRole("rowheader").first().innerText(), "Solar PV");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

try {
  // Use a single context so the same saved progress survives device resizing.
  const page = await browser.newPage({
    reducedMotion: "reduce",
    storageState: {
      cookies: [],
      origins: [
        {
          origin: new URL(base).origin,
          localStorage: [
            {
              name: "nucleus-progress",
              value: JSON.stringify({ state: { read: ["atom"], quizBest: {} }, version: 0 }),
            },
          ],
        },
      ],
    },
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await lessonRegression(page);
  await page.setViewportSize({ width: 390, height: 844 });

  await mobileRegression(page);
  assert.deepEqual(errors, []);
  console.log("Passed lesson, progress, lab sharing, glossary and comparison checks.");
} finally {
  await browser.close();
}

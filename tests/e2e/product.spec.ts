import { expect, test } from "@playwright/test";

test.describe("search", () => {
  test("filters exhibits by a URL query", async ({ page }) => {
    await page.goto("/search?q=entropy");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Find the idea.");
    await expect(page.locator('a[href="/entropy"]').first()).toBeVisible();
    await expect(page.locator('a[href="/rgb"]')).toHaveCount(0);
  });

  test("shows an empty state", async ({ page }) => {
    await page.goto("/search?q=zzzz-no-match");
    await expect(page.locator("text=Nothing matched.")).toBeVisible();
  });
});

test.describe("filters", () => {
  test("filters by depth", async ({ page }) => {
    await page.goto("/exhibits?level=starter");
    await expect(page.locator('a[href="/float"]').first()).toBeVisible();
    await expect(page.locator('a[href="/rsa"]')).toHaveCount(0);
  });
});

test.describe("embed mode", () => {
  test("hides site chrome and the chapter header", async ({ page }) => {
    await page.goto("/float?embed=1");
    await expect(page.locator("html")).toHaveAttribute("data-embed", "");
    await expect(page.locator("[data-site-nav]")).toBeHidden();
    await expect(page.locator("[data-site-footer]")).toBeHidden();
    await expect(page.locator("[data-chapter-header]")).toBeHidden();
    await expect(page.locator("#cold-open")).toBeVisible();
  });
});

test.describe("quiz", () => {
  test("gives feedback on the exit question", async ({ page }) => {
    await page.goto("/float#exit");
    const quiz = page.locator("#exit");
    await quiz
      .getByRole("button", { name: /no finite binary representation/i })
      .click();
    await expect(quiz.locator("text=Yes — that is the mechanism.")).toBeVisible();
    await expect(quiz.locator("text=Try again")).toBeVisible();
  });
});

import { expect, test } from "@playwright/test";

test.describe("landing", () => {
  test("shows both live exhibits", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "See why",
    );
    await expect(page.locator('a[href="/rgb"]').first()).toBeVisible();
    await expect(page.locator('a[href="/rsa"]').first()).toBeVisible();
    await expect(page.locator("text=Two exhibits live")).toBeVisible();
  });
});

test.describe("rgb", () => {
  test("renders every beat and restores a deep link", async ({ page }) => {
    await page.goto("/rgb?r=0&g=80&b=255");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "The Spectrum",
    );
    await expect(page.locator("section[id]")).toHaveCount(10);
    await expect(page.locator("#mechanism")).toContainText("#0050FF");
    await expect(page.locator("#sandbox input.kit-hex-input")).toHaveValue(
      "#0050FF",
    );
  });

  test("a keyboard slider writes to the URL", async ({ page }) => {
    await page.goto("/rgb");
    const slider = page
      .locator("#mechanism")
      .getByRole("slider", { name: "Red" });
    await slider.focus();
    await page.keyboard.press("ArrowLeft");
    await expect
      .poll(() => new URL(page.url()).searchParams.get("r"))
      .toBe("254");
  });
});

test.describe("rsa", () => {
  test("renders every beat and repairs a bad deep link", async ({ page }) => {
    await page.goto("/rsa?p=60&q=19&e=2&msg=72");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "The Lock",
    );
    await expect(page.locator("section[id]")).toHaveCount(9);
    await expect(
      page.locator("#walk").getByLabel("Message character"),
    ).toHaveValue("H");
    // p=60 is not prime and e=2 is not coprime with φ; the page sanitizes both.
    await expect(page.locator("#mechanism select").first()).toHaveValue("61");
  });

  test("break-my-key reports real factors", async ({ page }) => {
    await page.goto("/rsa");
    await page.getByRole("button", { name: "Break my key" }).click();
    await expect(page.locator("#how-it-fails [aria-live]")).toContainText(
      "53 × 61",
    );
  });
});

test.describe("notes and about", () => {
  test("side notes render their derivation", async ({ page }) => {
    await page.goto("/notes/totient");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "φ(n)",
    );
    await page.goto("/notes/gamma");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "The transfer function",
    );
  });

  test("about lists the constraints", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Small on purpose.",
    );
    await expect(page.locator("text=No accounts, no backend")).toBeVisible();
  });
});

test.describe("layout", () => {
  for (const path of ["/", "/rgb", "/rsa", "/about", "/notes/gamma"]) {
    test(`no horizontal overflow on ${path}`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }
});

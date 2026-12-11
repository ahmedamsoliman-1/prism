import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { liveExhibits } from "../../lib/exhibits";

const ROUTES = [
  "/",
  "/exhibits",
  "/notes",
  "/notes/totient",
  "/notes/gamma",
  "/about",
  "/search",
  ...liveExhibits.map((exhibit) => `/${exhibit.slug}`),
];

for (const route of ROUTES) {
  test(`axe: ${route}`, async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== "desktop",
      "axe runs once, on the desktop project",
    );

    await page.goto(route);
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page }).analyze();

    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => node.target),
      })),
    ).toEqual([]);
  });
}

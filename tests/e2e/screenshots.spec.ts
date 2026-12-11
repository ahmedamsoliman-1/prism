import { test } from "@playwright/test";

/**
 * Regenerates the README screenshots at both audit viewports.
 * Run with: pnpm test:e2e --grep screenshots
 */
test("screenshots", async ({ page }, testInfo) => {
  const suffix = testInfo.project.name;

  const shots: Array<readonly [string, string]> = [
    ["/", "landing"],
    ["/rgb", "rgb"],
    ["/rsa", "rsa"],
    ["/float", "float"],
    ["/hash", "hash"],
    ["/fourier", "fourier"],
    ["/bloom", "bloom"],
    ["/consistent-hashing", "consistent"],
    ["/time-zones", "timezones"],
    ["/compression", "compression"],
  ];

  if (testInfo.project.name === "desktop") {
    shots.push(
      ["/rgb#reveal", "rgb-reveal"],
      ["/rsa#walk", "rsa-walk"],
      ["/utf8#reveal", "utf8-reveal"],
      ["/bayes#reveal", "bayes-reveal"],
    );
  }

  for (const [route, name] of shots) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);

    const anchor = route.split("#")[1];
    if (anchor) {
      await page.evaluate((id) => {
        document.documentElement.style.scrollBehavior = "auto";
        document.getElementById(id)?.scrollIntoView({ block: "start" });
      }, anchor);
    }

    await page.waitForTimeout(500);
    await page.screenshot({
      path: `public/screenshots/${name}-${suffix}.png`,
      fullPage: false,
    });
  }
});

import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const SAMPLE_ROUTES = [
  "/",
  "/products/merchant-accounts/",
  "/pricing/",
  "/docs/en/",
  "/status/",
  "/app/login/",
];

for (const route of SAMPLE_ROUTES) {
  test(`smoke & asset integrity: ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const resp = await page.goto(route, { waitUntil: "load" });
    expect(resp?.status()).toBe(200);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
}

test("baseline axe-core accessibility scan on homepage", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  const results = await new AxeBuilder({ page }).analyze();
  console.log(
    "Homepage axe violations:",
    results.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length} nodes)`)
  );
  expect(results.passes.length).toBeGreaterThan(0);
});

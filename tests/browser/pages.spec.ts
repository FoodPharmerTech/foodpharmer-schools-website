import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/parents",
  "/recipes",
  "/signup",
  "/login",
  "/privacy",
  "/terms",
];

for (const path of pages)
  test(`${path} opens and fits the screen`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(sideways).toBeLessThanOrEqual(0);
    // Food Pharmer's rule: these words don't appear on the site.
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/\bpilot\b|(?<!-)\bfree\b/i);
    expect(errors).toEqual([]);
  });

test("a wrong address shows a helpful page", async ({ page }) => {
  for (const path of ["/no-such-page", "/recipes/no-such-recipe"]) {
    const response = await page.goto(path);
    if (path === "/no-such-page") expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "We can’t find this page" }),
    ).toBeVisible();
  }
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL("/");
});

test("shared links have a title, words and a picture", async ({
  page,
  request,
}) => {
  await page.goto("/parents");
  const tag = (name: string) =>
    page.locator(`meta[property="og:${name}"]`).getAttribute("content");
  expect(await tag("title")).toContain("For parents");
  expect(await tag("description")).toBeTruthy();
  const image = await request.get(new URL((await tag("image"))!).pathname);
  expect(image.headers()["content-type"]).toBe("image/jpeg");
  // WhatsApp leaves out pictures that are too heavy.
  expect((await image.body()).length).toBeLessThan(300_000);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/parents$/,
  );
});

test("search engines find every public page, and no private one", async ({
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Disallow: /dashboard");
  const map = await (await request.get("/sitemap.xml")).text();
  const paths = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (m) => new URL(m[1]).pathname,
  );
  expect(paths.length).toBeGreaterThan(7);
  for (const path of paths) {
    expect(path).not.toMatch(/admin|dashboard/);
    expect((await request.get(path)).status(), path).toBe(200);
  }
});

test("sign-up says what is missing", async ({ page }) => {
  await page.goto("/signup");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator("#consent-error")).toBeVisible();
  await expect(page).toHaveURL("/signup");
});

test("private addresses refuse strangers", async ({ request }) => {
  for (const path of ["/api/cron/reminders", "/api/cron/keep-alive"])
    expect((await request.get(path)).status()).toBe(401);
  const report = await request.post("/api/report-error", { data: {} });
  expect(report.status()).toBe(403);
});

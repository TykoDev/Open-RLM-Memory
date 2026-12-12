import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  let records = [{ id: "1", content: "Review project notes", type: "event", tags: ["work"], created_at: "2026-03-01T10:00:00" }];
  await page.route("**/health/config", route => route.fulfill({ json: {
    llm: { model: "test-model", base_url: "http://localhost" },
    embedding: { model: "test-embedding", dimensions: 512, base_url: "http://localhost" },
  } }));
  await page.route("**/api/v1/memory/**", route => {
    const request = route.request();
    const path = new URL(request.url()).pathname.split("/").pop();
    const other = request.headers()["x-memory-namespace"] === "other";
    if (path === "namespaces") return route.fulfill({ json: { namespaces: ["local", "other"] } });
    if (path === "stats") return route.fulfill({ json: {
      total_memories: other ? 0 : records.length, entries_today: 0, storage_size: 0, cache_hits_24h: 0,
      activity: [{ date: "2026-03-01", count: 1 }],
    } });
    if (path === "types") return route.fulfill({ json: { types: ["knowledge", "event"] } });
    if (path === "save") {
      records.unshift({ ...records[0], ...request.postDataJSON(), id: "2" });
      return route.fulfill({ json: { id: "2" } });
    }
    if (request.method() === "DELETE") records = records.filter(record => record.id !== path);
    const query = path === "search" ? request.postDataJSON().query : "";
    const results = other ? [] : records.filter(record => record.content.includes(query));
    return route.fulfill({ json: { results, total_results: results.length } });
  });
});

test("Root Dashboard loads correctly and switches namespace", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Review project notes")).toBeVisible();
  const week = page.getByRole("button", { name: "Last 7 days" });
  await week.click();
  await expect(week).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Model configuration" }).click();
  await expect(page.getByRole("dialog")).toContainText("test-embedding");
  await page.keyboard.press("Escape");
  await page.getByTitle("Switch namespace").click();
  await page.getByRole("menuitem", { name: "other" }).click();
  await expect(page.getByText("Add a memory to see it here.")).toBeVisible();
  await expect(page.getByText("Review project notes")).toHaveCount(0);
});

test("Save, search and delete a memory", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Add memory", { exact: true }).click();
  await page.getByLabel("Content").fill("New note");
  await page.getByText("Save memory").click();
  await expect(page.getByText("New note")).toBeVisible();
  await page.getByText("View all").click();
  await page.getByLabel("Search memories").fill("New");
  await expect(page.getByText("New note")).toBeVisible();
  await expect(page.getByText("Review project notes")).toHaveCount(0);
  page.once("dialog", dialog => dialog.accept());
  await page.getByLabel("Delete memory").click();
  await expect(page.getByText("No memories found.")).toBeVisible();
});

test("Mobile navigation and dark theme", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByLabel("Toggle dark mode").click();
  await expect(page.locator("html")).toHaveClass("dark");
  await page.getByRole("link", { name: "Memories", exact: true }).click();
  await expect(page.getByText("Review project notes")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Mobiele navigatie, toetsenbord, zoeken en landschap", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByLabel("Volgende illustratie").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".scene")).toHaveAttribute(
    "src",
    "/images/pad.webp",
  );
  await page.getByRole("button", { name: "Zoeken", exact: true }).click();
  await page.getByRole("searchbox").fill("stekjes");
  await expect(
    page.getByRole("dialog").getByText("Stekjes ruilen"),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("dialog").getByText("Agenda").click();
  await expect(page).toHaveURL(/agenda$/);
});
test("Kalender, categorie en activiteit", async ({ page }) => {
  await page.goto("/agenda");
  await page.getByLabel("Categorie").selectOption("Cultuur");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByText("Kalender", { exact: true }).click();
  await page.locator(".days button:enabled").first().click();
  await expect(page.locator(".result")).toContainText("1 activiteit op");
  await page.getByRole("heading", { name: "Muziek aan de vaart" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Muziek aan de vaart",
  );
  await page.getByRole("link", { name: "Dorpsmuziek", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Dorpsmuziek");
  await page.goBack();
  await page.goBack();
  await expect(page.locator(".result")).toContainText("1 activiteit op");
  await expect(page.getByLabel("Categorie")).toHaveValue("Cultuur");
  await page.getByLabel("Volgende maand").click();
  await expect(page.locator(".result")).toContainText("0 activiteiten");
});
test("Archief doorzoeken, lege uitkomst en een nummer openen", async ({
  page,
}) => {
  await page.goto("/bregenijs");
  await page.getByRole("searchbox").fill("geen-resultaat");
  await expect(page.getByRole("status")).toContainText("Geen resultaten");
  await page.getByRole("searchbox").fill("proef");
  await page.locator("article a").click();
  await expect(page.locator("main")).toContainText("Aan de leestafel");
});
for (const path of ["/contact", "/contact?type=activiteit", "/de-bining"]) {
  test("Formuliervalidatie en lokale opslag " + path, async ({ page }) => {
    await page.goto(path);
    const tomorrow = new Date(Date.now() + 86400000 * 2)
      .toISOString()
      .slice(0, 10);
    if (path === "/de-bining") {
      const day = page.locator(".days button:enabled").last();
      if ((await day.textContent()) === new Date().getUTCDate().toString())
        await page.getByLabel("Volgende maand").click();
      await day.click();
      await page.getByLabel("Starttijd").selectOption("12:00");
    }
    if (path.includes("activiteit")) {
      await page.getByLabel("Datum").fill(tomorrow);
      await page.getByLabel("Begintijd").fill("13:00");
    }
    const submit = page.locator('form button[type="submit"]');
    await submit.click();
    await expect(page.locator("form :invalid").first()).toBeVisible();
    await page.getByLabel("Naam", { exact: true }).fill("Test Inwoner");
    await page.getByLabel("E-mailadres").fill("bewoner@example.invalid");
    await page.locator("textarea").fill("Geautomatiseerd testbericht");
    await submit.click();
    await expect(page.getByRole("status")).toContainText("lokaal opgeslagen");
  });
}
test("Publieke routes, links, screenshots, breedte en browserfouten", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(180000);
  const routes = new Set(["/"]),
    errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const width of [1440, 390, 820]) {
    await page.setViewportSize({ width, height: width === 1440 ? 940 : 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      if (width === 1440)
        for (const link of await page
          .locator("a")
          .evaluateAll((nodes) =>
            nodes.map((a) => (a as HTMLAnchorElement).href),
          )) {
          if (link.startsWith(baseURL!))
            routes.add(new URL(link).pathname + new URL(link).search);
        }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route + " " + width,
      ).toBeLessThanOrEqual(width);
      if (process.env.CAPTURE && width !== 820) {
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            Array.from(document.images, (img) => {
              img.loading = "eager";
              return img.decode();
            }),
          );
        });
        await page.screenshot({
          path:
            process.env.CAPTURE +
            "/" +
            width +
            "/" +
            (route.slice(1).replaceAll(/[^a-z0-9]/gi, "-") || "home") +
            ".jpg",
          quality: 86,
          fullPage: true,
        });
      }
    }
  }
  console.log(routes.size, "routes gecontroleerd op 3 breedtes");
  expect(routes.size).toBeGreaterThan(27);
  expect(errors).toEqual([]);
});
test("Axe WCAG A en AA op zes kernroutes", async ({ page }) => {
  for (const path of [
    "/",
    "/agenda",
    "/contact",
    "/de-bining",
    "/nieuws",
    "/beheer",
  ]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect
      .soft(
        results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        path,
      )
      .toEqual([]);
  }
});
test("Zonder JavaScript blijft het contactformulier gesloten en op POST", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto("/contact");
  await expect(page.locator("form")).toHaveAttribute("method", "post");
  await expect(page.locator("form button")).toBeDisabled();
  await page.close();
});

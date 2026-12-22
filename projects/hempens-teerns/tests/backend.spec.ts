import { test, expect } from "@playwright/test";
import { randomBytes } from "node:crypto";

test("Dorpsbeheer · sessie, status, voorbeeld, archief, rollen en mobiele bediening", async ({
  page,
  baseURL,
}) => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  test.skip(
    !ADMIN_EMAIL || !ADMIN_PASSWORD,
    "Alleen uitvoeren met een lokale testdatabase en tijdelijk beheeraccount.",
  );
  test.setTimeout(80000);
  expect(["localhost", "127.0.0.1", "[::1]"]).toContain(
    new URL(baseURL!).hostname,
  );
  const title = "Controletekst " + randomBytes(4).toString("hex");
  await page.goto("/beheer");
  await page.getByLabel("E-mailadres").fill(ADMIN_EMAIL!);
  await page.getByLabel("Wachtwoord").fill(ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Inloggen" }).click();
  await expect(page.getByRole("heading", { name: "Overzicht" })).toBeVisible();
  await expect(page.getByText("Super Administrator")).toBeAttached();
  const nav = page.getByRole("navigation", { name: "Beheer" });
  await nav.getByText("Nieuwsberichten").click();
  await page.getByText("Nieuw toevoegen").click();
  await page.getByLabel("Titel").fill(title);
  await page
    .getByLabel("Inleiding")
    .fill("Tijdelijke tekst voor een geautomatiseerde controle.");
  await page.getByText("Voorbeeld bekijken").click();
  const preview = page.getByRole("dialog");
  await expect(preview.getByRole("heading")).toHaveText(title);
  await preview.getByRole("button", { name: "Sluiten" }).click();
  await page.getByRole("button", { name: "Opslaan" }).click();
  const article = page.getByRole("link").filter({ hasText: title });
  await expect(article).toContainText("Concept");
  await page.setViewportSize({ width: 375, height: 812 });
  await article.click();
  await page.getByLabel("Status").selectOption("public");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.getByRole("button", { name: "Opslaan" }).click();
  await expect(article).toContainText("Openbaar");
  await article.click();
  await page.locator("summary", { hasText: "Archiveren" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Archiveren" }).click();
  await expect(article).toContainText("Gearchiveerd");
  await nav.getByText("Mediabibliotheek").click();
  await expect(page.getByText("Nieuw toevoegen")).toBeVisible();
  await nav.getByText("Instellingen").click();
  await expect(page.getByLabel("Huidig wachtwoord")).toBeVisible();
  await page.getByRole("button", { name: "Uitloggen", exact: true }).click();
  await expect(page.getByRole("button", { name: "Inloggen" })).toBeVisible();
});

import { expect, test } from "@playwright/test";

import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { siteConfig } from "./src/config/site";

const emptyURL = "http://127.0.0.1:3285/";
test.beforeEach(async ({ page, baseURL }) => {
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== baseURL && url.origin + "/" !== emptyURL) return route.abort();
    if (url.pathname === "/api/files/fixture.png") {
      const body = await sharp({ create: { width: 8, height: 8, channels: 3, background: "blue" } }).png().toBuffer();
      return route.fulfill({ contentType: "image/png", body });
    }
    if (url.pathname === "/api/files/fixture.pdf") {
      const pdf = await PDFDocument.create();
      pdf.addPage().drawText("Fixture");
      return route.fulfill({ contentType: "application/pdf", body: Buffer.from(await pdf.save()) });
    }
    if (url.pathname.startsWith("/api/files/")) return route.abort();
    return route.continue();
  });
});
for (const width of [390, 1440, 1647, 1920]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(width + " " + colorScheme, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto("/");
      await expect(page.locator("h1")).toContainText("De los sistemas");
      await expect(page.locator("main h3 + p + ul")).toHaveCount(2);
      await expect(page.locator("#inicio img")).toHaveJSProperty("complete", true);
      expect(await page.locator("#inicio img").evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await expect(page.getByRole("link", { name: "Ver proyectos" })).toHaveAttribute("href", "#proyectos");
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("html")).toHaveClass(new RegExp(colorScheme));
      await expect(page.locator('#proyectos a[href^="https://github.com/rubenferbu/"]')).toHaveCount(6);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const margins = await page.locator(".hero .wrap, .quickstack, #proyectos").evaluateAll(nodes =>
        nodes.map(node => {
          const box = node.getBoundingClientRect();
          return [box.left, innerWidth - box.right];
        }));
      expect(margins).toHaveLength(3);
      expect(margins.flat().every(edge => Math.abs(edge - margins[0][0]) < 1)).toBe(true);
      const tree = await page.locator(".sceneTree").boundingBox();
      expect(tree?.width).toBeLessThanOrEqual(235);
      await page.keyboard.press("Tab");
      await expect(page.locator(":focus")).toBeVisible();
    });
  }
}
test("fixture CV and content", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Contenido local de prueba")).toBeVisible();
  const link = page.getByRole("link", { name: "Descargar CV" });
  await expect(link).toHaveAttribute("href", "/api/files/fixture.pdf");
  expect(await link.evaluate(async el => {
    const response = await fetch((el as HTMLAnchorElement).href);
    return [response.status, response.headers.get("content-type"), (await response.text()).slice(0, 5)];
  })).toEqual([200, "application/pdf", "%PDF-"]);
});

test("no photo or CV", async ({ page }) => {
  await page.goto(emptyURL);
  await expect(page.locator(".brand")).toContainText(siteConfig.initials);
  await expect(page.locator("#inicio img")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Descargar CV" })).toHaveCount(0);
  await expect(page.getByText(siteConfig.about.whatIDo)).toBeVisible();
});

for (const success of [false, true]) {
  test(success ? "announced success" : "announced failure and direct contact", async ({ page }) => {
    await page.goto(success ? emptyURL : "/");
    const section = page.locator("#contacto");
    await section.getByLabel("Nombre").fill("Test");
    await section.getByLabel("Correo").fill("test@example.org");
    await section.getByLabel("Mensaje").fill("Prueba local");
    await section.getByRole("button", { name: "Enviar mensaje" }).click();
    if (success) await expect(section.getByRole("status")).toHaveText("Mensaje enviado");
    else await expect(section.getByRole("alert")).toContainText("No se pudo enviar");
    await expect(section.getByRole("link", { name: siteConfig.email })).toHaveAttribute("href", "mailto:" + siteConfig.email);
  });
}

test("winter controls and voluntary greeting", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".gift.arrived")).toHaveCount(6);
  await page.click("#personalize");
  await page.fill("#visitorName", "Alex");
  await page.keyboard.press("Enter");
  await expect(page.locator("#greeting")).toContainText("Alex");
  await page.click("#nameControl");
  await page.click("#resetName");
  await expect(page.locator("#greeting")).not.toContainText("Alex");
  await page.click("#effects");
  await expect(page.locator("#snowCanvas")).toBeHidden();
  await page.click("#season");
  await expect(page.locator("#holidayBanner")).toBeHidden();
  await page.click("#theme");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByLabel("Buscar proyecto").fill("CyberWatch");
  await expect(page.locator("#proyectos article")).toHaveCount(1);
});

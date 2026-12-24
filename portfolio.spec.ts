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
      if (tree) expect(tree.width).toBeLessThanOrEqual(235);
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

for (const width of [320, 390, 768, 1363, 1647, 1920]) {
  test("safe winter layers and external links at " + width, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height: width === 1363 ? 936 : 900 });
    const response = await page.goto("/");
    expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
    await expect(page.locator("html")).toHaveAttribute("data-fx", "on");
    const links = page.locator("#credenciales a, footer a");
    await expect(links).toHaveCount(8);
    for (const link of await links.all()) {
      await expect(link.locator('[aria-hidden="true"]')).toHaveText("\u2197");
      await expect(link).not.toHaveAccessibleName(/nearr|\u2197/);
      await expect(link).not.toContainText("nearr");
    }
    await expect(page.locator('a[target="_blank"]:not([rel~="noopener"])')).toHaveCount(0);
    await expect(page.locator(".links a[href='#contacto']")).toBeVisible();
    for (const selector of ["#snowCanvas", "#winterScene"]) {
      await expect(page.locator(selector)).toHaveAttribute("aria-hidden", "true");
      await expect(page.locator(selector)).toHaveCSS("pointer-events", "none");
    }
    for (const selector of [".hero .actions", ".quickstack", ".projectLink", "#contacto button", "footer"]) {
      if (selector !== ".hero .actions") {
        await page.locator(selector).first().evaluate(el => el.scrollIntoView({block: "end", behavior: "instant"}));
      }
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const conflicts = await page.evaluate(() => {
        const visible = (el: Element) => getComputedStyle(el).visibility === "visible" && getComputedStyle(el).display !== "none";
        const decorations = [...document.querySelectorAll(".trainRun,.sleighRun,.sceneTree")].filter(visible);
        const protectedItems = [...document.querySelectorAll("a,button,footer,.quickstack")].filter(visible);
        return protectedItems.some(el => {
          const r = el.getBoundingClientRect();
          if (!r.width || r.top >= innerHeight || r.bottom <= 0) return false;
          if (r.bottom > innerHeight - 30 && getComputedStyle(document.querySelector("canvas")!).clipPath === "none") return true;
          return decorations.some(item => {
            const d = item.getBoundingClientRect();
            return d.left < r.right && d.right > r.left && d.bottom > r.top && d.top < r.bottom;
          });
        });
      });
      expect(conflicts, selector).toBe(false);
      if (selector === "footer") await expect(page.locator("#contacto")).toHaveCSS("opacity", "1");
      if (selector === "footer" || (selector === ".hero .actions" && width === 1363)) {
        await page.screenshot({ path: testInfo.outputPath(selector === "footer" ? "footer.png" : "top.png") });
      }
    }
    await expect(page.locator(".sceneTree")).toBeHidden();
    await expect(page.locator(".trainRun")).toBeHidden();
    await page.locator("footer a").first().focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("footer a").last()).toBeFocused();
    await page.keyboard.press("Control+Home");
    await page.locator("#effects").focus();
    await page.keyboard.press("Space");
    await expect(page.locator("#snowCanvas")).toBeHidden();
    await page.keyboard.press("Space");
    await expect(page.locator("#snowCanvas")).toBeVisible();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".gift")).toHaveCount(6);
    await expect(page.locator(".gift").last()).toHaveCSS("opacity", "1");
    await expect(page.locator(".sleighRun")).toBeHidden();
    expect(errors).toEqual([]);
  });
}

test("200% browser pinch zoom", async ({ page, context }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
  expect(await page.evaluate(() => visualViewport?.scale)).toBe(2);
  await page.locator("footer a").last().focus();
  await expect(page.locator("footer a").last()).toBeFocused();
  await expect(page.locator(".sceneTree")).toBeHidden();
});

test("short viewport keeps contact readable and accepts displayed project title", async ({ page }) => {
  await page.setViewportSize({width: 320, height: 240});
  await page.goto("/");
  await page.getByLabel("Buscar proyecto").fill("TimeTrack Pro");
  await expect(page.locator("#proyectos article h3")).toHaveText("TimeTrack Pro");
  await page.locator(".links a[href='#contacto']").click();
  await expect(page.locator("#contacto")).toBeInViewport();
  await expect(page.locator("#contacto")).toHaveCSS("opacity", "1");
  await page.getByLabel("Correo").focus();
  await expect(page.getByLabel("Correo")).toBeFocused();
});

for (const width of [390, 1440]) {
  test("public volunteering website at " + width, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 950 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
    await page.goto("/");
    const cards = page.locator("#proyectos article");
    await expect(cards).toHaveCount(7);
    const card = cards.nth(2);
    await expect(card.getByRole("heading")).toHaveText("Protección Civil Carmona");
    await expect(card.locator("a")).toHaveCount(1);
    const link = card.getByRole("link", { name: "Visitar la web" });
    await expect(link).toHaveAttribute("href", "https://proteccioncivilcarmona.vercel.app/");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(card).not.toContainText("GitHub");
    await card.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: testInfo.outputPath("projects-" + width + ".png") });
    await page.getByLabel("Buscar proyecto").fill("proteccion civil");
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText("Carmona");
    await page.getByLabel("Buscar proyecto").fill("voluntariado");
    await expect(cards).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

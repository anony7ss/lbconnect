import { test, expect } from "@playwright/test";

test.describe("LB CONNECT — Smoke & Functional QA", () => {
  test("Home carrega com Preloader, entrada 2s do iPhone 3D interativo, cursor PC e mapa sob demanda", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    await page.goto("/");
    // Aguarda o Preloader sair e a entrada do Hero estabilizar
    await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 5000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".hero-model-wrap")).toBeVisible({ timeout: 4000 });
    await expect(page.locator("#localizacao dd").first()).toContainText("Avenida Assis Brasil, 3982 — Porto Alegre, RS");

    // Cursor PC aparece e acompanha o ponteiro
    await page.mouse.move(420, 320);
    await expect(page.locator(".lb-cursor")).toHaveClass(/is-visible/);

    // Google Maps só carrega sob clique
    await expect(page.locator("iframe[src*='maps.google']")).toHaveCount(0);
    await page.getByRole("button", { name: "Carregar mapa interativo" }).click();
    await expect(page.locator("iframe[src*='maps.google']")).toHaveCount(1);

    expect(errors).toEqual([]);
  });

  test("Catálogo filtra por condição e detalhe abre consulta sem dados inventados", async ({ page }) => {
    await page.goto("/catalogo");
    await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 5000 });
    await page.getByRole("button", { name: "Seminovos" }).click();
    await expect(page).toHaveURL(/condicao=seminovo/);
    await expect(page.locator(".catalog-card").first()).toBeVisible();

    await page.goto("/catalogo/iphone-15-pro-novo");
    await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 5000 });
    await page.getByRole("radio", { name: "256 GB" }).click();
    const waUrl = await page.evaluate(() => {
      let opened = "";
      const orig = window.open;
      window.open = (u) => {
        opened = String(u ?? "");
        return null;
      };
      const btn = Array.from(document.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Consultar pelo WhatsApp"),
      );
      btn?.click();
      window.open = orig;
      return opened;
    });
    expect(waUrl).toContain("wa.me/5551997221881");
    expect(waUrl).toContain("256%20GB");
  });

  test("Navegação mobile abre/fecha menu fullscreen por Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 5000 });
    await page.getByRole("button", { name: "Abrir menu de navegação" }).click();
    await expect(page.locator("#site-menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#site-menu")).toBeHidden();
  });

  test("Área legal (/termos, /privacidade, /cookies) navega por artigos e salva preferências de cookies", async ({
    page,
  }) => {
    await page.goto("/termos");
    await expect(page.locator(".preloader")).toHaveCount(0, { timeout: 5000 });
    await expect(page.locator(".legal-article")).toHaveCount(12);
    await page.locator('.legal-toc-link[href="#art-3"]').click();
    await expect(page).toHaveURL(/#art-3/);
    await expect(page.locator("#art-3")).toContainText("isenção por indisponibilidade");

    await page.goto("/privacidade");
    await expect(page.locator(".legal-article")).toHaveCount(10);

    await page.goto("/cookies");
    await expect(page.locator(".legal-article")).toHaveCount(7);
    await page.getByRole("button", { name: "Manter apenas essenciais" }).click();
    await expect(page.locator(".cookie-status")).toContainText("essenciais");
  });

  test("Página /bio (Linktree) carrega instantaneamente com 3D leve e todos os 4 links oficiais", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/bio");
    await expect(page.locator(".preloader")).toHaveCount(0);
    await expect(page.locator(".nav")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Compre pelo WhatsApp/i })).toHaveAttribute(
      "href",
      /phone=5551997221881/,
    );
    await expect(page.getByRole("link", { name: /Entre no Grupo VIP/i })).toHaveAttribute(
      "href",
      /chat\.whatsapp\.com\/Dv46V1TGSoM5emPD4MGNtq/,
    );
    await expect(page.getByRole("link", { name: /Localização — Maps/i })).toHaveAttribute(
      "href",
      /google\.com\/maps\/place\/Av\.\+Assis\+Brasil/,
    );
    await expect(page.getByRole("link", { name: /Nos avalie no Google/i })).toHaveAttribute(
      "href",
      /merchant-review-solicitation/,
    );
    await expect(page.locator(".bio-3d-stage")).toBeVisible();

    // Testa dialog de compartilhamento com QR Code e cópia de link
    await page.getByRole("button", { name: /Compartilhar página e ver QR Code/i }).click();
    await expect(page.locator("dialog[open] .bio-qr-img")).toBeVisible({ timeout: 4000 });
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });
});

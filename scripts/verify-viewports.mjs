import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";

const base = process.env.BASE_URL || "http://127.0.0.1:3000";
const viewports = [
  ["mobile-360", 360, 800],
  ["mobile-390", 390, 844],
  ["android-412", 412, 915],
  ["tablet-768", 768, 1024],
  ["desktop-1024", 1024, 768],
  ["laptop-1280", 1280, 800],
  ["desktop-1440", 1440, 900],
  ["fullhd-1920", 1920, 1080],
  ["ultrawide-2560", 2560, 1440],
];

await mkdir("docs/captures", { recursive: true });
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist"],
});

const report = [];

// 1. Verifica todos os 9 viewports na Home (com override manual lb:motion=reduce para sweep rápido de layout + axe)
for (const [name, width, height] of viewports) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addInitScript(() => {
    try {
      localStorage.setItem("lb:motion", "reduce");
    } catch {}
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  const metrics = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    motionAttr: document.documentElement.dataset.motion,
    fontsLoaded: Array.from(document.fonts)
      .filter((f) => f.status === "loaded")
      .map((f) => `${f.family} ${f.weight} ${f.style}`),
  }));

  let axeViolations = [];
  if (name === "desktop-1440" || name === "mobile-390") {
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    axeViolations = axe.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.length,
      targets: v.nodes.slice(0, 4).map((n) => n.target.join(" ")),
      help: v.help,
    }));
  }

  report.push({ name, width, height, errors, ...metrics, axeViolations });
  await context.close();
}

// 2. Verifica animações SEMPRE ativas por padrão (mesmo com SO em reducedMotion: "reduce"), WebGL 3D em Desktop + Mobile, arraste 360° e descida 3D
const liveChecks = {};
for (const [label, vw, vh, isTouchDev] of [
  ["desktop-1440", 1440, 900, false],
  ["mobile-390", 390, 844, true],
]) {
  const ctx = await browser.newContext({
    viewport: { width: vw, height: vh },
    hasTouch: isTouchDev,
    isMobile: isTouchDev,
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errs.push(m.text());
  });

  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const defaultMotionAttr = await page.evaluate(() => document.documentElement.dataset.motion);
  await page.waitForTimeout(3300);

  const canvasReady = await page
    .locator(".traveler-layer canvas, .hero-canvas-layer.is-ready canvas")
    .count();
  const hasLive3DClass = await page.evaluate(() => document.documentElement.classList.contains("has-live-3d"));
  await page.screenshot({ path: `docs/captures/home-${label}-hero.png` });

  let cursorVisible = false;
  let dragInteractive = false;
  let menuShiftMaxPx = 0;
  if (label === "desktop-1440") {
    // Verifica cursor PC (pointermove)
    await page.mouse.move(620, 400);
    await page.waitForTimeout(120);
    cursorVisible = await page.locator(".lb-cursor.is-visible").count().then((c) => c > 0);

    // Testa arraste interativo no iPhone 3D (mouse drag)
    const stageBox = await page.locator(".hero-3d-shell.is-interactive").boundingBox();
    if (stageBox) {
      const cx = stageBox.x + stageBox.width / 2;
      const cy = stageBox.y + stageBox.height / 2;
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      await page.mouse.move(cx + 150, cy - 20, { steps: 10 });
      await page.mouse.up();
      await page.waitForTimeout(450);
      dragInteractive = true;
    }

    // Rola para o meio do Hero e captura
    await page.evaluate(() => window.scrollTo(0, 420));
    await page.waitForTimeout(700);
    await page.screenshot({ path: `docs/captures/home-${label}-hero-scroll.png` });

    // Captura descida entre Hero -> Onda -> Marquee -> Manifesto (3D viajando!)
    await page.locator("#manifesto").scrollIntoViewIfNeeded();
    await page.waitForTimeout(950);
    await page.screenshot({ path: `docs/captures/home-${label}-manifesto.png` });

    await page.locator("#destaques").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1050);
    await page.screenshot({ path: `docs/captures/home-${label}-featured.png` });

    await page.locator("#experiencia").scrollIntoViewIfNeeded();
    await page.waitForTimeout(950);
    await page.screenshot({ path: `docs/captures/home-${label}-anatomy.png` });

    await page.locator("#universo-apple").scrollIntoViewIfNeeded();
    await page.waitForTimeout(750);
    await page.screenshot({ path: `docs/captures/home-${label}-universe.png` });

    await page.locator("#assistencia").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `docs/captures/home-${label}-care.png` });

    await page.locator("#avaliacoes").scrollIntoViewIfNeeded();
    await page.waitForTimeout(750);
    await page.screenshot({ path: `docs/captures/home-${label}-reviews.png` });

    await page.locator(".final-cta").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `docs/captures/home-${label}-final.png` });

    await page.locator("footer").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1050);
    await page.screenshot({ path: `docs/captures/home-${label}-footer.png` });

    // Captura menu fullscreen aberto no desktop e mede layout shift horizontal (deve ser 0px!)
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    const beforeRect = await page.evaluate(() => {
      const nav = document.querySelector(".nav-inner")?.getBoundingClientRect();
      const main = document.querySelector("main")?.getBoundingClientRect();
      const btn = document.querySelector('button[aria-controls="site-menu"]')?.getBoundingClientRect();
      return {
        navW: nav?.width ?? 0,
        navLeft: nav?.left ?? 0,
        mainW: main?.width ?? 0,
        btnRight: btn?.right ?? 0,
      };
    });
    await page.getByRole("button", { name: "Abrir menu de navegação" }).click();
    await page.waitForTimeout(750);
    const duringRect = await page.evaluate(() => {
      const nav = document.querySelector(".nav-inner")?.getBoundingClientRect();
      const main = document.querySelector("main")?.getBoundingClientRect();
      const btn = document.querySelector('button[aria-controls="site-menu"]')?.getBoundingClientRect();
      return {
        navW: nav?.width ?? 0,
        navLeft: nav?.left ?? 0,
        mainW: main?.width ?? 0,
        btnRight: btn?.right ?? 0,
      };
    });
    await page.screenshot({ path: `docs/captures/home-${label}-menu.png` });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(550);
    menuShiftMaxPx = Math.max(
      Math.abs(duringRect.navW - beforeRect.navW),
      Math.abs(duringRect.navLeft - beforeRect.navLeft),
      Math.abs(duringRect.mainW - beforeRect.mainW),
      Math.abs(duringRect.btnRight - beforeRect.btnRight),
    );
  }

  if (label === "mobile-390") {
    // Testa giro 360° real por toque no Hero mobile
    const stageBox = await page.locator(".hero-3d-shell.is-interactive").boundingBox();
    if (stageBox) {
      const cx = stageBox.x + stageBox.width / 2;
      const cy = stageBox.y + stageBox.height / 2;
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx - 45, y: cy, id: 1 }] });
      for (let i = 1; i <= 8; i++) {
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: cx - 45 + i * 16, y: cy, id: 1 }],
        });
        await page.waitForTimeout(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(450);
      dragInteractive = true;
    }

    await page.locator("#manifesto").scrollIntoViewIfNeeded();
    await page.waitForTimeout(950);
    await page.screenshot({ path: `docs/captures/home-${label}-manifesto.png` });

    await page.locator("#experiencia").scrollIntoViewIfNeeded();
    await page.waitForTimeout(950);
    await page.screenshot({ path: `docs/captures/home-${label}-anatomy.png` });

    await page.locator("#universo-apple").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await page.screenshot({ path: `docs/captures/home-${label}-universe.png` });
    await page.evaluate(() => {
      const el = document.querySelector(".uplate-stage");
      if (el) el.scrollLeft = Math.round((el.scrollWidth - el.clientWidth) * 0.65);
    });
    await page.waitForTimeout(350);
    await page.screenshot({ path: `docs/captures/home-${label}-universe-swiped.png` });

    await page.locator("#assistencia").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `docs/captures/home-${label}-care.png` });

    await page.locator("#localizacao").scrollIntoViewIfNeeded();
    await page.waitForTimeout(550);
    await page.screenshot({ path: `docs/captures/home-${label}-location.png` });

    await page.locator("#avaliacoes").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await page.screenshot({ path: `docs/captures/home-${label}-reviews.png` });

    await page.locator(".final-cta").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `docs/captures/home-${label}-final.png` });
    await page.evaluate(() => window.scrollTo(0, 0));
  }

  const initialMapsIframes = await page.locator("iframe[src*='maps.google']").count();

  liveChecks[label] = {
    errors: errs,
    defaultMotionAttr,
    webglCanvasReady: canvasReady > 0,
    hasLive3DClass,
    cursorVisible,
    dragInteractive,
    menuShiftMaxPx,
    initialMapsIframes,
  };
  await ctx.close();
}

// 3. Verifica rotas secundárias, catálogo, filtros, detalhe, mapa sob demanda e ausência de Three.js nas rotas estáticas
const flowCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await flowCtx.addInitScript(() => {
  try {
    localStorage.setItem("lb:motion", "reduce");
  } catch {}
});
const flowPage = await flowCtx.newPage();
const flowErrors = [];
const secondaryRequests = [];
flowPage.on("pageerror", (e) => flowErrors.push(e.message));
flowPage.on("console", (m) => {
  if (m.type() === "error") flowErrors.push(m.text());
});
flowPage.on("request", (req) => {
  const url = req.url();
  const cur = flowPage.url();
  const allows3D =
    cur.endsWith("/") ||
    cur.includes("/catalogo/") ||
    cur.includes("/assistencia") ||
    cur.includes("/sobre") ||
    cur.includes("/bio");
  if (!allows3D && (url.includes("three") || url.includes(".glb"))) {
    secondaryRequests.push({ page: cur, url });
  }
});

const routesOk = {};
for (const route of [
  "/catalogo",
  "/catalogo/iphone-15-pro-novo",
  "/assistencia",
  "/sobre",
  "/bio",
  "/privacidade",
  "/termos",
  "/cookies",
]) {
  const res = await flowPage.goto(`${base}${route}`, { waitUntil: "networkidle" });
  const overflow = await flowPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  routesOk[route] = { status: res?.status() ?? 0, overflow };
  if (route === "/termos") {
    await flowPage.screenshot({ path: "docs/captures/termos-desktop-1440.png" });
  }
  if (route === "/cookies") {
    await flowPage.screenshot({ path: "docs/captures/cookies-desktop-1440.png" });
  }
}

// Captura /catalogo e /catalogo/iphone-15-pro-novo + testa filtros e diálogo de consulta
await flowPage.goto(`${base}/catalogo`, { waitUntil: "networkidle" });
await flowPage.screenshot({ path: "docs/captures/catalogo-desktop-1440.png" });
await flowPage.screenshot({ path: "docs/captures/catalogo-desktop-1440-full.png", fullPage: true });
await flowPage.setViewportSize({ width: 390, height: 844 });
await flowPage.waitForTimeout(200);
await flowPage.screenshot({ path: "docs/captures/catalogo-mobile-390.png" });
await flowPage.setViewportSize({ width: 1440, height: 900 });
await flowPage.waitForTimeout(150);
await flowPage.getByRole("button", { name: "Seminovos" }).click();
await flowPage.waitForTimeout(200);
const seminovosText = await flowPage.locator(".catalog-count").textContent();

// Testa visualizador 3D interativo + troca de cor fiel em /catalogo/iphone-15-pro-novo, /catalogo/iphone-17-pro e /catalogo/iphone-duo
const detailCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
const detailPage = await detailCtx.newPage();
await detailPage.goto(`${base}/catalogo/iphone-15-pro-novo`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(2200);
const detail3DReady = await detailPage.locator(".detail-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-titanio-preto.png" });
await detailPage.getByRole("radio", { name: "Titânio Natural" }).click();
await detailPage.waitForTimeout(700);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-titanio-natural.png" });
await detailPage.getByRole("radio", { name: "Titânio Branco" }).click();
await detailPage.waitForTimeout(700);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-titanio-branco.png" });

await detailPage.goto(`${base}/catalogo/iphone-18-pro-max`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const iphone183DReady = await detailPage.locator(".detail-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
await detailPage.getByRole("radio", { name: "Borgonha" }).click();
await detailPage.waitForTimeout(700);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-iphone-18-borgonha.png" });

await detailPage.goto(`${base}/catalogo/iphone-17-pro`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const iphone173DReady = await detailPage.locator(".detail-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
await detailPage.getByRole("radio", { name: "Laranja-cósmico" }).click();
await detailPage.waitForTimeout(700);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-iphone-17-laranja.png" });

await detailPage.goto(`${base}/catalogo/iphone-16-pro-max`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const iphone163DReady = await detailPage.locator(".detail-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-iphone-16-deserto.png" });

await detailPage.goto(`${base}/catalogo/iphone-14-pro-seminovo`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const iphone143DReady = await detailPage.locator(".detail-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
await detailPage.getByRole("radio", { name: "Roxo-Profundo" }).click();
await detailPage.waitForTimeout(700);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-iphone-14-roxo.png" });

await detailPage.goto(`${base}/catalogo/iphone-13-pro-max-seminovo`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const iphone133DReady = await detailPage.locator(".detail-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
await detailPage.getByRole("radio", { name: "Verde-Alpino" }).click();
await detailPage.waitForTimeout(700);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-iphone-13-verde.png" });

await detailPage.goto(`${base}/catalogo/iphone-12-pro-seminovo`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const iphone123DReady = await detailPage.locator(".detail-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
await detailPage.getByRole("radio", { name: "Dourado" }).click();
await detailPage.waitForTimeout(700);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-iphone-12-dourado.png" });

await detailPage.goto(`${base}/catalogo/iphone-11-seminovo`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const iphone113DReady = await detailPage.locator(".detail-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
await detailPage.getByRole("radio", { name: "(PRODUCT)RED" }).click();
await detailPage.waitForTimeout(700);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-iphone-11-vermelho.png" });

await detailPage.goto(`${base}/catalogo/iphone-duo`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const duoCatalog3DReady = await detailPage.locator(".detail-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-iphone-duo.png" });
await detailPage.getByRole("button", { name: "Tela aberta" }).click();
await detailPage.waitForTimeout(700);
await detailPage.screenshot({ path: "docs/captures/detalhe-3d-iphone-duo-open.png" });

await detailPage.goto(`${base}/assistencia`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const assistencia3DReady = await detailPage.locator(".showcase-3d-layer.is-visible canvas").count().then((c) => c > 0);
await detailPage.screenshot({ path: "docs/captures/assistencia-desktop-1440.png" });

await detailPage.goto(`${base}/sobre`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1800);
const sobre3DReady = await detailPage.locator(".showcase-3d-layer.is-visible canvas").count().then((c) => c > 0);
await detailPage.screenshot({ path: "docs/captures/sobre-desktop-1440.png" });
await detailPage.getByRole("button", { name: "Tela aberta" }).click();
await detailPage.waitForTimeout(800);
await detailPage.screenshot({ path: "docs/captures/sobre-desktop-1440-duo-open.png" });

// Testa página /bio (Linktree oficial + mini 3D interativo + axe-core + captura desktop e mobile)
await detailPage.goto(`${base}/bio`, { waitUntil: "networkidle" });
await detailPage.waitForTimeout(1600);
const bio3DReady = await detailPage.locator(".bio-3d-canvas-wrap.is-ready canvas").count().then((c) => c > 0);
const bioAxe = await new AxeBuilder({ page: detailPage }).withTags(["wcag2a", "wcag2aa"]).analyze();
const bioAxeViolations = bioAxe.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help }));
await detailPage.screenshot({ path: "docs/captures/bio-desktop-1440.png" });
await detailPage.setViewportSize({ width: 390, height: 844 });
await detailPage.waitForTimeout(500);
const bioMobileOverflow = await detailPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
await detailPage.screenshot({ path: "docs/captures/bio-mobile-390.png" });
await detailCtx.close();

await flowPage.goto(`${base}/catalogo/iphone-15-pro-novo`, { waitUntil: "networkidle" });
await flowPage.screenshot({ path: "docs/captures/detalhe-desktop-1440.png" });
const openedWaUrl = await flowPage.evaluate(() => {
  let captured = "";
  const orig = window.open;
  window.open = (url) => {
    captured = String(url ?? "");
    return null;
  };
  const btn = Array.from(document.querySelectorAll("button")).find((b) =>
    b.textContent?.includes("Consultar pelo WhatsApp"),
  );
  btn?.click();
  window.open = orig;
  return captured;
});
const whatsappRedirectOk = openedWaUrl.includes("wa.me/5551997221881");

// Testa Google Maps sob demanda na Home
await flowPage.goto(`${base}/`, { waitUntil: "networkidle" });
const mapsBeforeClick = await flowPage.locator("iframe[src*='maps.google']").count();
await flowPage.getByRole("button", { name: "Carregar mapa interativo" }).click();
await flowPage.waitForTimeout(300);
const mapsAfterClick = await flowPage.locator("iframe[src*='maps.google']").count();

await flowCtx.close();
await browser.close();

const summary = {
  viewports: report,
  liveChecks,
  routes: routesOk,
  secondaryThreeLeaks: secondaryRequests,
  detail3DReady,
  iphone183DReady,
  iphone173DReady,
  iphone163DReady,
  iphone143DReady,
  iphone133DReady,
  iphone123DReady,
  iphone113DReady,
  duoCatalog3DReady,
  assistencia3DReady,
  sobre3DReady,
  bio3DReady,
  bioMobileOverflow,
  bioAxeViolations,
  catalogFilterSeminovos: seminovosText?.trim(),
  whatsappRedirectOk,
  mapsOnDemandOk: mapsBeforeClick === 0 && mapsAfterClick === 1,
  flowErrors,
};

await writeFile("docs/captures/verify-report.json", JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));

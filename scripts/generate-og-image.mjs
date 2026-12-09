import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "@playwright/test";

const root = path.resolve(import.meta.dirname, "..");
const outOg = path.join(root, "src/app/opengraph-image.png");
const outTwitter = path.join(root, "src/app/twitter-image.png");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".webp": "image/webp",
};

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Chango';
    src: url('/src/fonts/chango-latin-400-normal.woff2') format('woff2');
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: 'Bricolage';
    src: url('/src/fonts/bricolage-grotesque-latin-400-normal.woff2') format('woff2');
    font-weight: 400;
  }
  @font-face {
    font-family: 'Bricolage';
    src: url('/src/fonts/bricolage-grotesque-latin-500-normal.woff2') format('woff2');
    font-weight: 500;
  }
  @font-face {
    font-family: 'Bricolage';
    src: url('/src/fonts/bricolage-grotesque-latin-600-normal.woff2') format('woff2');
    font-weight: 600;
  }
  @font-face {
    font-family: 'Bricolage';
    src: url('/src/fonts/bricolage-grotesque-latin-700-normal.woff2') format('woff2');
    font-weight: 700;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #0A0A0A;
    color: #FFFFFF;
    font-family: 'Bricolage', system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .card {
    position: relative;
    width: 1200px;
    height: 630px;
    background: #0A0A0A;
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    overflow: hidden;
  }

  /* Sutileza de estúdio fotográfico sob os aparelhos (sem neon) */
  .studio-bloom {
    position: absolute;
    right: -40px;
    top: 50%;
    transform: translateY(-50%);
    width: 680px;
    height: 680px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(255, 255, 255, 0.13) 0%,
      rgba(56, 168, 245, 0.08) 38%,
      rgba(10, 10, 10, 0) 70%
    );
    pointer-events: none;
  }

  /* Moldura hairline discreta */
  .frame-border {
    position: absolute;
    inset: 22px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 28px;
    pointer-events: none;
    z-index: 10;
  }

  .left {
    position: relative;
    z-index: 5;
    width: 710px;
    padding: 66px 24px 66px 76px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .brand-row {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .brand-mark {
    width: 38px;
    height: 45px;
    object-fit: contain;
  }
  .brand-word {
    font-family: 'Chango', sans-serif;
    font-size: 23px;
    letter-spacing: -0.04em;
    color: #FFFFFF;
    line-height: 1;
  }
  .brand-sep {
    width: 1px;
    height: 18px;
    background: rgba(255, 255, 255, 0.18);
    margin: 0 4px;
  }
  .brand-since {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.6);
  }

  .hero-copy {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .headline {
    font-family: 'Chango', sans-serif;
    font-size: 64px;
    line-height: 1.04;
    letter-spacing: -0.03em;
    color: #FFFFFF;
  }
  .headline em {
    font-style: normal;
    color: #38A8F5;
  }
  .sub {
    font-size: 22px;
    font-weight: 500;
    line-height: 1.42;
    color: #B4B4BE;
    max-width: 560px;
    letter-spacing: -0.01em;
  }

  .meta-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .meta-pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 18px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    font-size: 15px;
    font-weight: 600;
    color: #ECECF0;
    letter-spacing: -0.005em;
  }
  .meta-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #38A8F5;
  }

  .right {
    position: relative;
    z-index: 4;
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-right: 42px;
  }

  .phone-back {
    position: absolute;
    right: 32px;
    top: 46px;
    width: 340px;
    height: auto;
    transform: rotate(7deg);
    opacity: 0.94;
    filter: drop-shadow(0 28px 42px rgba(0, 0, 0, 0.72));
  }

  .phone-front {
    position: relative;
    z-index: 2;
    width: 390px;
    height: auto;
    transform: translate(-54px, 14px) rotate(-6deg);
    filter: drop-shadow(0 36px 54px rgba(0, 0, 0, 0.85));
  }
</style>
</head>
<body>
  <div class="card">
    <div class="studio-bloom"></div>
    <div class="frame-border"></div>

    <div class="left">
      <div class="brand-row">
        <img class="brand-mark" src="/public/brand/lb-connect-mark-dark.png" alt="" />
        <span class="brand-word">LB CONNECT</span>
        <span class="brand-sep"></span>
        <span class="brand-since">Desde 2019</span>
      </div>

      <div class="hero-copy">
        <h1 class="headline">
          iPhones com<br /><em>confiança.</em>
        </h1>
        <p class="sub">
          Proporcionando conquistas desde 2019. Novos, seminovos selecionados e assistência técnica especializada.
        </p>
      </div>

      <div class="meta-row">
        <span class="meta-pill">
          <span class="meta-dot"></span>
          Av. Assis Brasil, 3982 · Porto Alegre, RS
        </span>
      </div>
    </div>

    <div class="right">
      <img class="phone-back" src="/public/images/hero/iphone-15-pro-poster.webp" alt="" />
      <img class="phone-front" src="/public/images/hero/iphone-pro-silver-back-cutout.webp" alt="" />
    </div>
  </div>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }
  const safePath = path.normalize(req.url.split("?")[0]).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(root, safePath);
  if (!filePath.startsWith(root) || !fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(150);

const rawPng = await page.screenshot({ type: "png" });
const optimized = await sharp(rawPng).png({ compressionLevel: 9, palette: false }).toBuffer();

fs.writeFileSync(outOg, optimized);
fs.writeFileSync(outTwitter, optimized);
console.log(`Generated ${path.relative(root, outOg)} (${Math.round(optimized.length / 1024)} KB)`);

await browser.close();
server.close();

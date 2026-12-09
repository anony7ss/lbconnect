import sharp from "sharp";
import { copyFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const fontsDir = path.join(root, "src/fonts");
const brandDir = path.join(root, "public/brand");

await mkdir(fontsDir, { recursive: true });
await mkdir(brandDir, { recursive: true });

// 1. Copia fontes OFL locais do projeto Brasa (Chango + Bricolage Grotesque) para src/fonts/
const fonts = [
  ["chango", "chango-latin-400-normal.woff2"],
  ["bricolage-grotesque", "bricolage-grotesque-latin-400-normal.woff2"],
  ["bricolage-grotesque", "bricolage-grotesque-latin-500-normal.woff2"],
  ["bricolage-grotesque", "bricolage-grotesque-latin-600-normal.woff2"],
  ["bricolage-grotesque", "bricolage-grotesque-latin-700-normal.woff2"],
];

let copied = 0;
for (const [pkg, file] of fonts) {
  const src = path.join(root, "node_modules/@fontsource", pkg, "files", file);
  const dest = path.join(fontsDir, file);
  await copyFile(src, dest);
  copied++;
}
console.log(`Fontes locais copiadas: ${copied}/${fonts.length}`);

// 2. Processa a logo oficial (public/brand/source-logo.png) em variantes transparentes positiva e negativa
const sourceLogo = path.join(brandDir, "source-logo.png");
try {
  await stat(sourceLogo);
} catch {
  console.warn("Aviso: public/brand/source-logo.png não encontrado; etapa de logo ignorada.");
  process.exit(0);
}

const { data: raw, info } = await sharp(sourceLogo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const idx = (x, y) => (y * w + x) * 4;
const isNearWhite = (x, y, thresh = 235) => {
  const i = idx(x, y);
  return raw[i] >= thresh && raw[i + 1] >= thresh && raw[i + 2] >= thresh;
};
const isBlue = (r, g, b) => b > r + 22 && b > 85;

// BFS flood-fill a partir das bordas externas para identificar fundo branco exterior
const extBg = new Uint8Array(w * h);
const queue = new Int32Array(w * h);
let qh = 0;
let qt = 0;
const push = (x, y) => {
  const p = y * w + x;
  if (extBg[p]) return;
  if (!isNearWhite(x, y, 226)) return;
  extBg[p] = 1;
  queue[qt++] = p;
};
for (let x = 0; x < w; x++) {
  push(x, 0);
  push(x, h - 1);
}
for (let y = 0; y < h; y++) {
  push(0, y);
  push(w - 1, y);
}
while (qh < qt) {
  const p = queue[qh++];
  const x = p % w;
  const y = (p - x) / w;
  if (x > 0) push(x - 1, y);
  if (x < w - 1) push(x + 1, y);
  if (y > 0) push(x, y - 1);
  if (y < h - 1) push(x, y + 1);
}

// Detecta a linha horizontal que separa a maçã (parte superior) da palavra CONNECT (parte inferior)
let appleBottomY = Math.floor(h * 0.72);
for (let y = Math.floor(h * 0.68); y < Math.floor(h * 0.84); y++) {
  let darkCount = 0;
  for (let x = 0; x < w; x++) {
    const i = idx(x, y);
    if (raw[i] < 200 || raw[i + 1] < 200 || raw[i + 2] < 200) darkCount++;
  }
  if (darkCount === 0) {
    appleBottomY = y;
    break;
  }
}

// Máscara exata do selo azul: pixels azuis + checkmark branco interior + contorno recortado (raio 2.5px)
const blueMask = new Uint8Array(w * h);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = idx(x, y);
    if (isBlue(raw[i], raw[i + 1], raw[i + 2])) {
      blueMask[y * w + x] = 1;
    }
  }
}

// Flood-fill a partir de pixels azuis para detectar o checkmark branco completamente cercado pelo azul
const badgeInterior = new Uint8Array(w * h);
{
  // Encontra o centro geométrico do selo azul
  let sx = 0, sy = 0, cnt = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (blueMask[y * w + x]) { sx += x; sy += y; cnt++; }
    }
  }
  const cx = Math.round(sx / Math.max(1, cnt));
  const cy = Math.round(sy / Math.max(1, cnt));
  // Qualquer pixel claro dentro de um raio apertado ao redor do centro do selo que não seja extBg pertence ao checkmark
  const cQueue = new Int32Array(w * h);
  let ch = 0, ct = 0;
  for (let y = Math.max(0, cy - 22); y <= Math.min(h - 1, cy + 22); y++) {
    for (let x = Math.max(0, cx - 22); x <= Math.min(w - 1, cx + 22); x++) {
      const p = y * w + x;
      const i = p * 4;
      const lum = 0.299 * raw[i] + 0.587 * raw[i + 1] + 0.114 * raw[i + 2];
      if (!extBg[p] && !blueMask[p] && lum > 150 && Math.hypot(x - cx, y - cy) < 18) {
        badgeInterior[p] = 1;
        cQueue[ct++] = p;
      }
    }
  }
  while (ch < ct) {
    const p = cQueue[ch++];
    const x = p % w;
    const y = (p - x) / w;
    for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const np = ny * w + nx;
      if (badgeInterior[np] || blueMask[np] || extBg[np]) continue;
      const ni = np * 4;
      const nlum = 0.299 * raw[ni] + 0.587 * raw[ni + 1] + 0.114 * raw[ni + 2];
      if (nlum > 120 && Math.hypot(nx - cx, ny - cy) < 22) {
        badgeInterior[np] = 1;
        cQueue[ct++] = np;
      }
    }
  }
}

// Contorno exato (dilatação circular de 3px ao redor do selo azul) — zero retângulo!
const badgeRim = new Uint8Array(w * h);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    if (!blueMask[y * w + x]) continue;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy > 10) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
          const np = ny * w + nx;
          if (!blueMask[np] && !badgeInterior[np]) badgeRim[np] = 1;
        }
      }
    }
  }
}

const inBadge = (x, y) => {
  const p = y * w + x;
  return blueMask[p] === 1 || badgeInterior[p] === 1 || badgeRim[p] === 1;
};

// Verifica se um pixel toca o fundo externo (para antialiasing limpo sem halo branco)
const touchesExtBg = (x, y) => {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < w && ny >= 0 && ny < h && extBg[ny * w + nx]) return true;
    }
  }
  return false;
};

const lightBuf = Buffer.alloc(w * h * 4);
const darkBuf = Buffer.alloc(w * h * 4);

for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const p = y * w + x;
    const i = p * 4;
    const r = raw[i];
    const g = raw[i + 1];
    const b = raw[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const belowApple = y >= appleBottomY;
    const isExt = extBg[p] === 1 || (belowApple && isNearWhite(x, y, 232));

    if (isExt) {
      lightBuf[i + 3] = 0;
      darkBuf[i + 3] = 0;
      continue;
    }

    const bluePx = isBlue(r, g, b);
    const edgeToBg = touchesExtBg(x, y) || belowApple;

    // --- VERSÃO POSITIVA (para fundos claros: #F6F7F9 / #FFFFFF) ---
    if (bluePx) {
      lightBuf[i] = r;
      lightBuf[i + 1] = g;
      lightBuf[i + 2] = b;
      lightBuf[i + 3] = 255;
    } else if (edgeToBg && lum > 100 && !inBadge(x, y)) {
      // Borda anti-aliased sobre branco -> desconta halo branco mantendo preto nítido
      const alpha = Math.max(0, Math.min(255, Math.round(((255 - lum) / 245) * 255)));
      lightBuf[i] = 13;
      lightBuf[i + 1] = 17;
      lightBuf[i + 2] = 23;
      lightBuf[i + 3] = alpha;
    } else {
      lightBuf[i] = r;
      lightBuf[i + 1] = g;
      lightBuf[i + 2] = b;
      lightBuf[i + 3] = 255;
    }

    // --- VERSÃO NEGATIVA (para fundos escuros: #090B0F / #11151C) ---
    if (inBadge(x, y)) {
      if (blueMask[p] === 1) {
        // Preserva o Azul Verificado #0A83CD fielmente
        darkBuf[i] = r;
        darkBuf[i + 1] = g;
        darkBuf[i + 2] = b;
        darkBuf[i + 3] = 255;
      } else if (badgeInterior[p] === 1) {
        // Checkmark branco dentro do selo azul
        darkBuf[i] = 255;
        darkBuf[i + 1] = 255;
        darkBuf[i + 2] = 255;
        darkBuf[i + 3] = 255;
      } else if (edgeToBg) {
        // Contorno externo do selo em contato com fundo escuro
        const alpha = Math.max(0, Math.min(255, Math.round(((255 - lum) / 245) * 255)));
        darkBuf[i] = 9;
        darkBuf[i + 1] = 11;
        darkBuf[i + 2] = 15;
        darkBuf[i + 3] = alpha;
      } else {
        // Contorno recortado fino separando o selo azul da maçã branca
        darkBuf[i] = 9;
        darkBuf[i + 1] = 11;
        darkBuf[i + 2] = 15;
        darkBuf[i + 3] = 255;
      }
    } else if (belowApple) {
      // Palavra "CONNECT" em branco nítido (#F3F5F8) com antialiasing limpo
      const alpha = Math.max(0, Math.min(255, Math.round(((255 - lum) / 245) * 255)));
      darkBuf[i] = 243;
      darkBuf[i + 1] = 245;
      darkBuf[i + 2] = 248;
      darkBuf[i + 3] = alpha;
    } else if (edgeToBg) {
      // Contorno externo da maçã -> branco nítido com alpha suave
      const alpha = Math.max(0, Math.min(255, Math.round(((255 - lum) / 245) * 255)));
      darkBuf[i] = 243;
      darkBuf[i + 1] = 245;
      darkBuf[i + 2] = 248;
      darkBuf[i + 3] = alpha;
    } else {
      // Interior da maçã: inverte preto <-> branco (maçã branca #F3F5F8, monograma LB em #090B0F)
      const inv = 255 - lum;
      const t = Math.max(0, Math.min(1, inv / 255));
      darkBuf[i] = Math.round(9 + (243 - 9) * t);
      darkBuf[i + 1] = Math.round(11 + (245 - 11) * t);
      darkBuf[i + 2] = Math.round(15 + (248 - 15) * t);
      darkBuf[i + 3] = 255;
    }
  }
}

// Helper para recortar exatamente pela caixa de pixels opacos (sem quirks de trim) e exportar PNG transparente
async function saveTrimmed(buf, outPath, cropHeight = h) {
  let minX = w;
  let minY = cropHeight;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < cropHeight; y++) {
    for (let x = 0; x < w; x++) {
      const a = buf[(y * w + x) * 4 + 3];
      if (a > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const pad = 2;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const right = Math.min(w - 1, maxX + pad);
  const bottom = Math.min(cropHeight - 1, maxY + pad);
  const extractW = Math.max(1, right - left + 1);
  const extractH = Math.max(1, bottom - top + 1);

  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: extractW, height: extractH })
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  const meta = await sharp(outPath).metadata();
  const s = await stat(outPath);
  console.log(`Logo salva: ${path.basename(outPath)} (${meta.width}x${meta.height}, ${(s.size / 1024).toFixed(1)} KB)`);
}

await saveTrimmed(lightBuf, path.join(brandDir, "lb-connect-logo-light.png"), h);
await saveTrimmed(darkBuf, path.join(brandDir, "lb-connect-logo-dark.png"), h);
await saveTrimmed(lightBuf, path.join(brandDir, "lb-connect-mark-light.png"), appleBottomY);
await saveTrimmed(darkBuf, path.join(brandDir, "lb-connect-mark-dark.png"), appleBottomY);

import { execFileSync } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "public/models");

const MODELS = {
  "iphone-11": {
    input: path.join(root, "iphone_11.glb"),
    output: path.join(outDir, "iphone-11.opt.glb"),
  },
  "iphone-12-pro": {
    input: path.join(root, "iphone_12_pro.glb"),
    output: path.join(outDir, "iphone-12-pro.opt.glb"),
  },
  "iphone-13-pro-max": {
    input: path.join(root, "apple_iphone_13_pro_max.glb"),
    output: path.join(outDir, "iphone-13-pro-max.opt.glb"),
  },
  "iphone-14-pro": {
    input: path.join(root, "iphone_14_pro.glb"),
    output: path.join(outDir, "iphone-14-pro.opt.glb"),
  },
  "iphone-15-pro": {
    input: path.join(root, "iphone_15_pro.glb"),
    output: path.join(outDir, "iphone-15-pro.opt.glb"),
  },
  "iphone-16-pro-max": {
    input: path.join(root, "iphone_16_pro_max.glb"),
    output: path.join(outDir, "iphone-16-pro-max.opt.glb"),
  },
  "iphone-17-pro": {
    input: path.join(root, "iphone_17_pro.glb"),
    output: path.join(outDir, "iphone-17-pro.opt.glb"),
  },
  "iphone-duo": {
    input: path.join(root, "iphone_duo_3d_model_-_by_pikkme_studio.glb"),
    output: path.join(outDir, "iphone-duo.opt.glb"),
  },
  "iphone-pro-silver": {
    input: path.join(root, "apple-iphone-18-pro-max-silver-2026/source/apple_iphone_18_pro_max_silver.glb"),
    output: path.join(outDir, "iphone-pro-silver.opt.glb"),
  },
};

const pass = process.argv.find((a) => a.startsWith("--pass="))?.split("=")[1];
const modelArg = process.argv.find((a) => a.startsWith("--model="))?.split("=")[1] ?? "all";

await mkdir(outDir, { recursive: true });

if (!pass) {
  const keys = modelArg === "all" ? Object.keys(MODELS) : [modelArg];
  for (const key of keys) {
    const entry = MODELS[key];
    if (!entry) {
      console.error(`Modelo desconhecido: ${key}`);
      process.exit(1);
    }
    const origStat = await stat(entry.input);
    console.log(`\nOrigem (intocada): ${path.relative(root, entry.input)} — ${(origStat.size / 1048576).toFixed(2)} MB`);

    execFileSync(process.execPath, [import.meta.filename, `--model=${key}`, "--pass=geom"], { stdio: "inherit" });
    execFileSync(process.execPath, [import.meta.filename, `--model=${key}`, "--pass=tex"], { stdio: "inherit" });

    const optStat = await stat(entry.output);
    const pct = (((origStat.size - optStat.size) / origStat.size) * 100).toFixed(1);
    console.log(
      `Derivado final: ${path.relative(root, entry.output)} — ${(optStat.size / 1048576).toFixed(2)} MB (-${pct}%)`,
    );
  }
  process.exit(0);
}

const active = MODELS[modelArg];
if (!active) {
  console.error(`Modelo desconhecido: ${modelArg}`);
  process.exit(1);
}
const inputPath = active.input;
const outputPath = active.output;

if (pass === "geom") {
  const { NodeIO } = await import("@gltf-transform/core");
  const { ALL_EXTENSIONS } = await import("@gltf-transform/extensions");
  const { dedup, join, prune, quantize, weld } = await import("@gltf-transform/functions");

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const doc = await io.read(inputPath);
  if (modelArg === "iphone-14-pro") {
    for (const mat of doc.getRoot().listMaterials()) {
      // Corrige exportacao BLEND que desabilitava depthWrite e deixava lentes traseiras vazarem na tela frontal
      mat.setAlphaMode("OPAQUE");
    }
  }
  await doc.transform(
    dedup(),
    prune(),
    weld({ tolerance: 0.0001 }),
    join({ keepNamed: false }),
    quantize({
      quantizePosition: 14,
      quantizeNormal: 10,
      quantizeTexcoord: 12,
    }),
  );
  await io.write(outputPath, doc);
  console.log(
    `[geom] Meshes: ${doc.getRoot().listMeshes().length} | Materiais: ${doc.getRoot().listMaterials().length} | Texturas: ${doc.getRoot().listTextures().length}`,
  );
}

if (pass === "tex") {
  const { default: sharp } = await import("sharp");
  const { NodeIO } = await import("@gltf-transform/core");
  const { ALL_EXTENSIONS, EXTTextureWebP } = await import("@gltf-transform/extensions");

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const doc = await io.read(outputPath);
  doc.createExtension(EXTTextureWebP).setRequired(false);

  let texBefore = 0;
  let texAfter = 0;
  for (const texture of doc.getRoot().listTextures()) {
    const raw = texture.getImage();
    if (!raw) continue;
    texBefore += raw.byteLength;
    if (raw.byteLength < 4096) {
      texAfter += raw.byteLength;
      continue;
    }
    const buf = Buffer.from(raw);
    const meta = await sharp(buf).metadata();
    const isScreen = (meta.height ?? 0) > 1200;
    const maxDim = isScreen ? 1024 : 512;
    const webpBuf = await sharp(buf)
      .resize({ width: maxDim, height: maxDim, fit: "inside" })
      .webp({ quality: isScreen ? 86 : 82 })
      .toBuffer();

    if (webpBuf.byteLength < raw.byteLength) {
      texture.setImage(new Uint8Array(webpBuf));
      texture.setMimeType("image/webp");
      texAfter += webpBuf.byteLength;
    } else {
      texAfter += raw.byteLength;
    }
  }

  await io.write(outputPath, doc);
  console.log(
    `[tex] Texturas: ${(texBefore / 1048576).toFixed(2)} MB -> ${(texAfter / 1048576).toFixed(2)} MB`,
  );
}

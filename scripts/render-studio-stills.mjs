import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import { chromium } from "@playwright/test";

const root = path.resolve(import.meta.dirname, "..");
const heroDir = path.join(root, "public/images/hero");
const catalogDir = path.join(root, "public/images/catalog");

await mkdir(heroDir, { recursive: true });
await mkdir(catalogDir, { recursive: true });

const mimeTypes = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".mjs": "application/javascript",
  ".glb": "model/gltf-binary",
};

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>html,body,canvas{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent;}</style>
<script type="importmap">
{
  "imports": {
    "three": "/node_modules/three/build/three.module.js",
    "three/addons/": "/node_modules/three/examples/jsm/"
  }
}
</script>
</head>
<body>
<script type="module">
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(2);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;

const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.01, 10);
camera.position.set(0, 0, 0.31);

const amb = new THREE.AmbientLight(0xffffff, 0.56);
scene.add(amb);
const key = new THREE.DirectionalLight(0xffffff, 2.15);
key.position.set(1.5, 2.4, 2.7);
scene.add(key);
const fill = new THREE.DirectionalLight(0xf8f8f7, 1.0);
fill.position.set(-1.3, 0.7, 1.6);
scene.add(fill);
const rimWhite = new THREE.DirectionalLight(0xffffff, 1.85);
rimWhite.position.set(-1.8, 1.8, -1.6);
scene.add(rimWhite);

const group = new THREE.Group();
scene.add(group);

const loader = new GLTFLoader();
let currentModel = null;

window.__loadModel = (url, visibleChildIndex = null, materialOverrides = null) => new Promise((resolve, reject) => {
  if (currentModel) {
    group.remove(currentModel);
    currentModel = null;
  }
  loader.load(url, (gltf) => {
    const model = gltf.scene;
    if (visibleChildIndex !== null) {
      const rootNode = model.getObjectByName("GLTF_SceneRootNode");
      if (rootNode) {
        rootNode.children.forEach((child, idx) => {
          child.visible = idx === visibleChildIndex;
        });
      }
    }
    model.updateMatrixWorld(true);
    const box = new THREE.Box3();
    if (visibleChildIndex !== null) {
      const rootNode = model.getObjectByName("GLTF_SceneRootNode");
      if (rootNode && rootNode.children[visibleChildIndex]) {
        box.setFromObject(rootNode.children[visibleChildIndex]);
      } else {
        box.setFromObject(model);
      }
    } else {
      box.setFromObject(model);
    }
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 0.16;
    const scale = 0.16 / maxDim;

    const holder = new THREE.Group();
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    model.traverse((obj) => {
      if (obj.isMesh) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          if ("envMapIntensity" in m) m.envMapIntensity = 1.35;
          const ov = materialOverrides?.[m.name];
          if (ov) {
            if (ov.clearMap) m.map = null;
            if (ov.color) m.color.set(ov.color);
            if (typeof ov.metalness === "number") m.metalness = ov.metalness;
            if (typeof ov.roughness === "number") m.roughness = ov.roughness;
            m.needsUpdate = true;
          }
        });
      }
    });
    holder.add(model);
    group.add(holder);
    currentModel = holder;
    resolve(true);
  }, undefined, reject);
});

window.__renderPose = ({ bg, rotX, rotY, rotZ, camZ, exposure }) => {
  renderer.setClearColor(bg ? new THREE.Color(bg) : 0x000000, bg ? 1 : 0);
  renderer.toneMappingExposure = exposure ?? 1.25;
  group.rotation.set(rotX, rotY, rotZ);
  camera.position.set(0, 0, camZ ?? 0.31);
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
  return true;
};
window.__ready = true;
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html" });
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

const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist"],
});

const page = await browser.newPage({ viewport: { width: 900, height: 1125 } });
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 20000 });

const shots = [
  {
    name: "hero-poster",
    model: "/public/models/iphone-15-pro.opt.glb",
    out: path.join(heroDir, "iphone-15-pro-poster.webp"),
    pose: { bg: null, rotX: 0.07, rotY: Math.PI * 0.83, rotZ: -0.055, camZ: 0.31, exposure: 1.3 },
    omitBg: true,
  },
  {
    name: "iphone-cutout-back",
    model: "/public/models/iphone-15-pro.opt.glb",
    out: path.join(heroDir, "iphone-15-pro-back-cutout.webp"),
    pose: { bg: null, rotX: -0.04, rotY: Math.PI * 0.14, rotZ: 0.04, camZ: 0.31, exposure: 1.35 },
    omitBg: true,
  },
  {
    name: "iphone-cutout-profile",
    model: "/public/models/iphone-15-pro.opt.glb",
    out: path.join(heroDir, "iphone-15-pro-profile-cutout.webp"),
    pose: { bg: null, rotX: 0.03, rotY: Math.PI * 0.36, rotZ: -0.04, camZ: 0.31, exposure: 1.34 },
    omitBg: true,
  },
  {
    name: "catalog-front",
    model: "/public/models/iphone-15-pro.opt.glb",
    out: path.join(catalogDir, "iphone-15-pro-front-cutout.webp"),
    pose: { bg: null, rotX: 0.06, rotY: Math.PI * 0.84, rotZ: -0.04, camZ: 0.32, exposure: 1.32 },
    omitBg: true,
  },
  {
    name: "catalog-back",
    model: "/public/models/iphone-15-pro.opt.glb",
    out: path.join(catalogDir, "iphone-15-pro-back-cutout.webp"),
    pose: { bg: null, rotX: -0.04, rotY: Math.PI * 0.14, rotZ: 0.04, camZ: 0.32, exposure: 1.36 },
    omitBg: true,
  },
  {
    name: "catalog-profile",
    model: "/public/models/iphone-15-pro.opt.glb",
    out: path.join(catalogDir, "iphone-15-pro-profile-cutout.webp"),
    pose: { bg: null, rotX: 0.02, rotY: Math.PI * 0.38, rotZ: 0.03, camZ: 0.32, exposure: 1.35 },
    omitBg: true,
  },
  {
    name: "silver-back-cutout",
    model: "/public/models/iphone-pro-silver.opt.glb",
    out: path.join(heroDir, "iphone-pro-silver-back-cutout.webp"),
    pose: { bg: null, rotX: -0.04, rotY: Math.PI * 1.15, rotZ: 0.04, camZ: 0.31, exposure: 1.2 },
    omitBg: true,
  },
  {
    name: "silver-profile-cutout",
    model: "/public/models/iphone-pro-silver.opt.glb",
    out: path.join(heroDir, "iphone-pro-silver-profile-cutout.webp"),
    pose: { bg: null, rotX: 0.04, rotY: Math.PI * 0.84, rotZ: -0.05, camZ: 0.31, exposure: 1.2 },
    omitBg: true,
  },
  {
    name: "duo-fold-cutout",
    model: "/public/models/iphone-duo.opt.glb",
    visibleChildIndex: 0,
    out: path.join(heroDir, "iphone-duo-cutout.webp"),
    pose: { bg: null, rotX: 0.07, rotY: -0.34, rotZ: -0.02, camZ: 0.32, exposure: 1.22 },
    omitBg: true,
  },
  {
    name: "duo-open-cutout",
    model: "/public/models/iphone-duo.opt.glb",
    visibleChildIndex: 2,
    out: path.join(heroDir, "iphone-duo-open-cutout.webp"),
    pose: { bg: null, rotX: 0.06, rotY: -0.32, rotZ: -0.02, camZ: 0.33, exposure: 1.22 },
    omitBg: true,
  },
  // Novos modelos do catálogo com orientações verificadas e acabamentos reais calibrados
  {
    name: "iphone-11-back",
    model: "/public/models/iphone-11.opt.glb",
    out: path.join(catalogDir, "iphone-11-back-cutout.webp"),
    pose: { bg: null, rotX: -0.04, rotY: Math.PI * 0.14, rotZ: 0.04, camZ: 0.32, exposure: 1.18 },
    materialOverrides: {
      cpCRQJEjwskJfrh: { color: "#cec3e2", metalness: 0.06, roughness: 0.22 },
      GxwCmSgPoHeWcJP: { color: "#c3b7d8", metalness: 0.08, roughness: 0.3 },
      zxfwxKHwauVfXRZ: { color: "#d5cbec", metalness: 0.2, roughness: 0.08 },
      iqBhVDhZFwZMJQW: { color: "#c9bddf", metalness: 0.16, roughness: 0.24 },
      rjZBcwgXmeNssMr: { color: "#bfb2d8", metalness: 0.72, roughness: 0.34 },
      XQgLyqgSmnudXQJ: { color: "#bfb2d8", metalness: 0.72, roughness: 0.34 },
      daWPeTsFgjqatVY: { color: "#7f7298", metalness: 0.72, roughness: 0.38 },
      lAnurazBaSrgctP: { color: "#8e81a8", metalness: 0.4, roughness: 0.45 },
      ymzWHUdxAtfTJpO: { color: "#a699be", metalness: 0.4, roughness: 0.42 },
      uYkxRuVXsETgcDZ: { color: "#7f7298", metalness: 0.4, roughness: 0.45 },
    },
    omitBg: true,
  },
  {
    name: "iphone-11-front",
    model: "/public/models/iphone-11.opt.glb",
    out: path.join(catalogDir, "iphone-11-front-cutout.webp"),
    pose: { bg: null, rotX: 0.04, rotY: Math.PI * 1.14, rotZ: -0.03, camZ: 0.32, exposure: 1.18 },
    materialOverrides: {
      cpCRQJEjwskJfrh: { color: "#cec3e2", metalness: 0.06, roughness: 0.22 },
      rjZBcwgXmeNssMr: { color: "#bfb2d8", metalness: 0.72, roughness: 0.34 },
      XQgLyqgSmnudXQJ: { color: "#bfb2d8", metalness: 0.72, roughness: 0.34 },
    },
    omitBg: true,
  },
  {
    name: "iphone-12-pro-back",
    model: "/public/models/iphone-12-pro.opt.glb",
    out: path.join(catalogDir, "iphone-12-pro-back-cutout.webp"),
    pose: { bg: null, rotX: -0.04, rotY: Math.PI * 1.14, rotZ: 0.04, camZ: 0.32, exposure: 1.24 },
    omitBg: true,
  },
  {
    name: "iphone-12-pro-front",
    model: "/public/models/iphone-12-pro.opt.glb",
    out: path.join(catalogDir, "iphone-12-pro-front-cutout.webp"),
    pose: { bg: null, rotX: 0.04, rotY: Math.PI * 0.14, rotZ: -0.03, camZ: 0.32, exposure: 1.24 },
    omitBg: true,
  },
  {
    name: "iphone-13-pro-max-back",
    model: "/public/models/iphone-13-pro-max.opt.glb",
    out: path.join(catalogDir, "iphone-13-pro-max-back-cutout.webp"),
    pose: { bg: null, rotX: -0.04, rotY: Math.PI * 0.14, rotZ: 0.04, camZ: 0.32, exposure: 1.22 },
    omitBg: true,
  },
  {
    name: "iphone-13-pro-max-front",
    model: "/public/models/iphone-13-pro-max.opt.glb",
    out: path.join(catalogDir, "iphone-13-pro-max-front-cutout.webp"),
    pose: { bg: null, rotX: 0.04, rotY: Math.PI * 1.14, rotZ: -0.03, camZ: 0.32, exposure: 1.22 },
    omitBg: true,
  },
  {
    name: "iphone-14-pro-back",
    model: "/public/models/iphone-14-pro.opt.glb",
    out: path.join(catalogDir, "iphone-14-pro-back-cutout.webp"),
    pose: { bg: null, rotX: -0.04, rotY: Math.PI * 0.14, rotZ: 0.04, camZ: 0.32, exposure: 1.24 },
    omitBg: true,
  },
  {
    name: "iphone-14-pro-front",
    model: "/public/models/iphone-14-pro.opt.glb",
    out: path.join(catalogDir, "iphone-14-pro-front-cutout.webp"),
    pose: { bg: null, rotX: 0.04, rotY: Math.PI * 1.14, rotZ: -0.03, camZ: 0.32, exposure: 1.24 },
    omitBg: true,
  },
  {
    name: "iphone-16-pro-max-back",
    model: "/public/models/iphone-16-pro-max.opt.glb",
    out: path.join(catalogDir, "iphone-16-pro-max-back-cutout.webp"),
    pose: { bg: null, rotX: -0.04, rotY: Math.PI * 1.64, rotZ: 0.04, camZ: 0.32, exposure: 1.22 },
    omitBg: true,
  },
  {
    name: "iphone-16-pro-max-front",
    model: "/public/models/iphone-16-pro-max.opt.glb",
    out: path.join(catalogDir, "iphone-16-pro-max-front-cutout.webp"),
    pose: { bg: null, rotX: 0.04, rotY: Math.PI * 0.64, rotZ: -0.03, camZ: 0.32, exposure: 1.22 },
    omitBg: true,
  },
  {
    name: "iphone-17-pro-back",
    model: "/public/models/iphone-17-pro.opt.glb",
    out: path.join(catalogDir, "iphone-17-pro-back-cutout.webp"),
    pose: { bg: null, rotX: -0.04, rotY: Math.PI * 0.14, rotZ: 0.04, camZ: 0.32, exposure: 1.18 },
    materialOverrides: {
      Anodized_aluminum: { color: "#d6642b", metalness: 0.72, roughness: 0.32 },
      Frosted_glass: { color: "#e37e47", metalness: 0.12, roughness: 0.38 },
      Plastic_antena: { color: "#be5420", metalness: 0.25, roughness: 0.5 },
      Metal_Screw: { color: "#b54f1d", metalness: 0.85, roughness: 0.24 },
    },
    omitBg: true,
  },
  {
    name: "iphone-17-pro-front",
    model: "/public/models/iphone-17-pro.opt.glb",
    out: path.join(catalogDir, "iphone-17-pro-front-cutout.webp"),
    pose: { bg: null, rotX: 0.04, rotY: Math.PI * 1.14, rotZ: -0.03, camZ: 0.32, exposure: 1.18 },
    materialOverrides: {
      Anodized_aluminum: { color: "#d6642b", metalness: 0.72, roughness: 0.32 },
      Frosted_glass: { color: "#e37e47", metalness: 0.12, roughness: 0.38 },
      Plastic_antena: { color: "#be5420", metalness: 0.25, roughness: 0.5 },
      Metal_Screw: { color: "#b54f1d", metalness: 0.85, roughness: 0.24 },
    },
    omitBg: true,
  },
];

let loadedKey = "";
for (const shot of shots) {
  const key = `${shot.model}|${shot.visibleChildIndex ?? "all"}|${JSON.stringify(shot.materialOverrides ?? null)}`;
  if (key !== loadedKey) {
    await page.evaluate(
      ({ url, idx, ov }) => window.__loadModel(url, idx, ov),
      { url: shot.model, idx: shot.visibleChildIndex ?? null, ov: shot.materialOverrides ?? null },
    );
    loadedKey = key;
  }
  await page.evaluate((pose) => window.__renderPose(pose), shot.pose);
  await page.waitForTimeout(80);
  const pngBuf = await page.screenshot({ type: "png", omitBackground: shot.omitBg });
  await sharp(pngBuf).webp({ quality: 88, effort: 6 }).toFile(shot.out);
  const s = fs.statSync(shot.out);
  console.log(`Rendered ${shot.name} -> ${path.relative(root, shot.out)} (${Math.round(s.size / 1024)} KB)`);
}

await browser.close();
server.close();

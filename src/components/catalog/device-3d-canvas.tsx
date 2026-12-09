"use client";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { Device3DModel } from "@/types/catalog";
import { getEnvResolution, getRecommendedDpr } from "@/lib/webgl";

const MODEL_PATHS: Record<Device3DModel, string> = {
  "iphone-11": "/models/iphone-11.opt.glb",
  "iphone-12-pro": "/models/iphone-12-pro.opt.glb",
  "iphone-13-pro-max": "/models/iphone-13-pro-max.opt.glb",
  "iphone-14-pro": "/models/iphone-14-pro.opt.glb",
  "iphone-15-pro": "/models/iphone-15-pro.opt.glb",
  "iphone-16-pro-max": "/models/iphone-16-pro-max.opt.glb",
  "iphone-17-pro": "/models/iphone-17-pro.opt.glb",
  "iphone-18-pro-max": "/models/iphone-pro-silver.opt.glb",
  "iphone-duo": "/models/iphone-duo.opt.glb",
};

const TARGET_SIZES: Record<Device3DModel, number> = {
  "iphone-11": 0.158,
  "iphone-12-pro": 0.16,
  "iphone-13-pro-max": 0.16,
  "iphone-14-pro": 0.16,
  "iphone-15-pro": 0.16,
  "iphone-16-pro-max": 0.16,
  "iphone-17-pro": 0.16,
  "iphone-18-pro-max": 0.16,
  "iphone-duo": 0.156,
};

const INITIAL_ROTATIONS: Record<Device3DModel, [number, number, number]> = {
  "iphone-11": [-0.04, Math.PI * 0.14, 0],
  "iphone-12-pro": [-0.04, Math.PI * 1.14, 0],
  "iphone-13-pro-max": [-0.04, Math.PI * 0.14, 0],
  "iphone-14-pro": [-0.04, Math.PI * 0.14, 0],
  "iphone-15-pro": [-0.04, Math.PI * 0.14, 0],
  "iphone-16-pro-max": [-0.04, Math.PI * 1.64, 0],
  "iphone-17-pro": [-0.04, Math.PI * 0.14, 0],
  "iphone-18-pro-max": [-0.03, Math.PI * 1.14, 0],
  "iphone-duo": [0.05, -0.36, 0],
};

export interface Detail3DState {
  rotY: number;
  rotX: number;
  velY: number;
  velX: number;
  targetRotY: number | null;
  targetRotX: number | null;
  isDragging: boolean;
}

interface FinishPalette {
  back: string;
  bump: string;
  frame: string;
  trim: string;
  metalness: number;
  roughness: number;
}

/**
 * Paletas oficiais Apple Brasil calibradas sob iluminação de estúdio 100% neutra (sem dominante azul):
 * Cobrem todas as gerações presentes no catálogo 3D da LB CONNECT (iPhone 11 até 18 Pro Max + Duo).
 */
const FINISH_PALETTES: Record<string, FinishPalette> = {
  // Titânio (15 Pro / 16 Pro Max / 18 Pro Max / Duo)
  "titanio-preto": {
    back: "#1d1d1f",
    bump: "#161618",
    frame: "#28282b",
    trim: "#3d3d40",
    metalness: 0.78,
    roughness: 0.34,
  },
  "titanio-natural": {
    back: "#beb9b0",
    bump: "#aca79d",
    frame: "#b4afa6",
    trim: "#8b867d",
    metalness: 0.85,
    roughness: 0.28,
  },
  "titanio-azul": {
    back: "#2d3b50",
    bump: "#232f42",
    frame: "#314158",
    trim: "#4c5f7b",
    metalness: 0.84,
    roughness: 0.32,
  },
  "titanio-branco": {
    back: "#f1efe9",
    bump: "#e4e1da",
    frame: "#e5e2db",
    trim: "#c8c4bb",
    metalness: 0.8,
    roughness: 0.24,
  },
  "titanio-deserto": {
    back: "#e5dacb",
    bump: "#d8cbb8",
    frame: "#bfa688",
    trim: "#d3c4b0",
    metalness: 0.84,
    roughness: 0.27,
  },

  // Linha 17 Pro & 18 Pro Max
  "laranja-cosmico": {
    back: "#e58149",
    bump: "#bd531e",
    frame: "#d46228",
    trim: "#f5b085",
    metalness: 0.72,
    roughness: 0.31,
  },
  "azul-intenso": {
    back: "#293f5f",
    bump: "#1b2b42",
    frame: "#223552",
    trim: "#4c6891",
    metalness: 0.78,
    roughness: 0.3,
  },
  borgonha: {
    back: "#611b29",
    bump: "#49121e",
    frame: "#6d2232",
    trim: "#943b4d",
    metalness: 0.8,
    roughness: 0.28,
  },
  prateado: {
    back: "#e6e6e4",
    bump: "#d8d8d6",
    frame: "#dcdcd9",
    trim: "#f4f4f2",
    metalness: 0.86,
    roughness: 0.24,
  },

  // Linha 14 Pro
  "preto-espacial": {
    back: "#232326",
    bump: "#1a1a1d",
    frame: "#2b2b2f",
    trim: "#3d3d42",
    metalness: 0.86,
    roughness: 0.2,
  },
  "roxo-profundo": {
    back: "#594c67",
    bump: "#463a54",
    frame: "#4e415c",
    trim: "#3a3047",
    metalness: 0.86,
    roughness: 0.2,
  },

  // Linha 12 Pro & 13 Pro Max (aço inoxidável cirúrgico)
  "azul-sierra": {
    back: "#a5c0d9",
    bump: "#8fb0cf",
    frame: "#9cb9d4",
    trim: "#6b88a4",
    metalness: 0.88,
    roughness: 0.16,
  },
  "azul-pacifico": {
    back: "#2f576a",
    bump: "#254657",
    frame: "#2a4f61",
    trim: "#1d3a47",
    metalness: 0.88,
    roughness: 0.16,
  },
  "verde-alpino": {
    back: "#4c5c4a",
    bump: "#3c4a3b",
    frame: "#455543",
    trim: "#324031",
    metalness: 0.88,
    roughness: 0.16,
  },
  grafite: {
    back: "#464543",
    bump: "#383735",
    frame: "#403f3d",
    trim: "#2d2c2b",
    metalness: 0.88,
    roughness: 0.16,
  },
  dourado: {
    back: "#f3e6cc",
    bump: "#e4d2b0",
    frame: "#e2c896",
    trim: "#c9ae78",
    metalness: 0.9,
    roughness: 0.15,
  },

  // Linha 11 (vidro traseiro brilhante + alumínio anodizado)
  roxo: {
    back: "#cfc4e3",
    bump: "#bfb2d6",
    frame: "#bfb1d8",
    trim: "#9287a6",
    metalness: 0.72,
    roughness: 0.34,
  },
  preto: {
    back: "#1d1d1f",
    bump: "#161618",
    frame: "#262628",
    trim: "#444448",
    metalness: 0.72,
    roughness: 0.35,
  },
  branco: {
    back: "#f5f4f0",
    bump: "#e8e6e0",
    frame: "#e4e3df",
    trim: "#b8b7b2",
    metalness: 0.72,
    roughness: 0.32,
  },
  verde: {
    back: "#b4e1ce",
    bump: "#a0d3be",
    frame: "#9fd1bc",
    trim: "#729e8c",
    metalness: 0.72,
    roughness: 0.34,
  },
  amarelo: {
    back: "#fbe58b",
    bump: "#ebd271",
    frame: "#ecd578",
    trim: "#b8a350",
    metalness: 0.72,
    roughness: 0.34,
  },
  vermelho: {
    back: "#c82333",
    bump: "#a81b29",
    frame: "#b81f2e",
    trim: "#e66c78",
    metalness: 0.72,
    roughness: 0.34,
  },
};

// Mapeamentos exatos dos materiais PBR de cada modelo GLB
const IPHONE11_BACK = new Set(["cpCRQJEjwskJfrh", "GxwCmSgPoHeWcJP"]);
const IPHONE11_BUMP = new Set(["lAnurazBaSrgctP", "ymzWHUdxAtfTJpO", "uYkxRuVXsETgcDZ"]);
const IPHONE11_COAT = new Set(["zxfwxKHwauVfXRZ", "iqBhVDhZFwZMJQW"]);
const IPHONE11_FRAME = new Set(["rjZBcwgXmeNssMr", "XQgLyqgSmnudXQJ", "daWPeTsFgjqatVY"]);
const IPHONE11_TRIM = new Set(["HeITATdTtCnXcQK", "kwzRnYDwxrnKgVV"]);

const IPHONE12_BACK = new Set(["Body"]);
const IPHONE12_BUMP = new Set(["PacificBlue", "Flash2", "Antenna"]);
const IPHONE12_FRAME = new Set(["BodyFrame"]);
const IPHONE12_TRIM = new Set(["Logo"]);

const IPHONE13_BACK = new Set(["Body"]);
const IPHONE13_BUMP = new Set(["Camera_Frame", "Camera_Frame.001", "Antenna"]);
const IPHONE13_FRAME = new Set(["Frame", "Frame2"]);
const IPHONE13_TRIM = new Set(["Logo"]);

const IPHONE15_BACK = new Set(["oZRkkORNzkufnGD", "yhcAXNGcJWCqtIS"]);
const IPHONE15_BUMP = new Set(["bCgzXjHOanGdTFV", "fkUApOHLQsMUdfd", "mcPrzcBUcdqUybC", "eHgELfGhsUorIYR"]);
const IPHONE15_FRAME = new Set([
  "eShKpuMNVJTRrgg",
  "dxCVrUCvYhjVxqy",
  "yiDkEwDSyEhavuP",
  "KSIxMqttXxxmOYl",
  "PpwUTnTFZJXxCoE",
]);
const IPHONE15_TRIM = new Set(["dwrMminMXjXXeek"]);
const IPHONE15_GLASS_COAT = "ZQfGMLaFcpPaLMU";

const IPHONE16_BACK = new Set(["basecolor.001"]);
const IPHONE16_FRAME = new Set(["metalframe.002"]);
const IPHONE16_TRIM = new Set(["apple_logo.001"]);

const IPHONE17_BACK = new Set(["Frosted_glass"]);
const IPHONE17_BUMP = new Set(["Plastic_antena"]);
const IPHONE17_FRAME = new Set(["Anodized_aluminum", "Metal_Screw"]);
const IPHONE17_TRIM = new Set(["Glass_tint"]);

const IPHONE18_BACK = new Set(["COLOUR_Silver_Backpanel"]);
const IPHONE18_FRAME = new Set([
  "COLOUR_Silver_Side_Panel",
  "COLOUR_Silver_Side_Panel_Gloss",
  "COLOUR_Silver_Aniso",
  "COLOUR_Silver_Antenna",
  "COLOUR_Silver_Button_Detail_Border",
  "COLOUR_Silver_Side_Button_Detail",
  "COLOUR_Silver_Screws",
  "BASE_Silver_Plastic",
]);
const IPHONE18_TRIM = new Set(["COLOUR_Silver_Apple"]);

const DUO_BACK = new Set(["apple-material"]);
const DUO_FRAME = new Set(["apple-material-sides", "apple-material-sides-lighter", "apple-material-sides-darker"]);

/**
 * Gera uma textura tintada em canvas para o atlas único do iPhone 14 Pro,
 * preservando 100% da tela frontal, Dynamic Island, flash e lentes pretas intactas.
 */
function buildIPhone14TintedTexture(
  sourceTexture: THREE.Texture,
  palette: FinishPalette,
): THREE.CanvasTexture | null {
  const img = sourceTexture.image as HTMLImageElement | ImageBitmap | HTMLCanvasElement | undefined;
  if (!img || typeof document === "undefined") return null;

  const rawW = "naturalWidth" in img ? img.naturalWidth : img.width;
  const rawH = "naturalHeight" in img ? img.naturalHeight : img.height;
  if (!rawW || !rawH) return null;

  // Limita a 512px (mesma resolução do atlas WebP otimizado) para troca de cor 4x mais rápida no mobile
  const width = Math.min(512, rawW);
  const height = Math.min(512, rawH);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, width, height);
  const frame = ctx.getImageData(0, 0, width, height);
  const data = frame.data;

  const cBack = new THREE.Color(palette.back);
  const cBump = new THREE.Color(palette.bump);
  const cTrim = new THREE.Color(palette.trim);

  const screenX0 = Math.floor(width * 0.625);
  const screenX1 = Math.ceil(width * 0.948);
  const screenY1 = Math.ceil(height * 0.665);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Preserva a tela OLED frontal e Dynamic Island pixel a pixel
      if (x >= screenX0 && x <= screenX1 && y <= screenY1) continue;

      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const chroma = max - min;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Mantém reflexos coloridos das lentes, flash quente e pretos puros das bordas/câmeras
      if (chroma > 20 || lum < 24 || lum > 200) continue;

      let target = cBack;
      let gain = 1;
      if (lum < 60) {
        // Maçã traseira e frisos escuros
        target = cTrim;
        gain = Math.max(0.65, Math.min(1.15, lum / 44));
      } else if (lum > 112) {
        // Plateau de câmeras e aro metálico
        target = cBump;
        gain = Math.max(0.85, Math.min(1.15, lum / 128));
      } else {
        // Vidro traseiro principal
        target = cBack;
        gain = Math.max(0.82, Math.min(1.16, lum / 88));
      }

      data[idx] = Math.min(255, Math.round(target.r * 255 * gain));
      data[idx + 1] = Math.min(255, Math.round(target.g * 255 * gain));
      data[idx + 2] = Math.min(255, Math.round(target.b * 255 * gain));
    }
  }

  ctx.putImageData(frame, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = sourceTexture.flipY;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Calcula o bounding box exato no espaço LOCAL de `root` (imune à rotação/posição do grupo pai).
 * Corrige o desalinhamento de poses deslocadas no GLB (como iPhone Duo dobrado vs. tela aberta).
 */
function computeLocalBounds(root: THREE.Object3D, target: THREE.Object3D): THREE.Box3 {
  root.updateWorldMatrix(true, true);
  const invRoot = root.matrixWorld.clone().invert();
  const localMat = new THREE.Matrix4();
  const meshBox = new THREE.Box3();
  const total = new THREE.Box3();
  target.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    if (!mesh.geometry) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    if (!mesh.geometry.boundingBox) return;
    localMat.multiplyMatrices(invRoot, mesh.matrixWorld);
    meshBox.copy(mesh.geometry.boundingBox).applyMatrix4(localMat);
    total.union(meshBox);
  });
  return total;
}

function resolvePalette(colorId: string, fallbackHex: string): FinishPalette {
  const preset = FINISH_PALETTES[colorId];
  if (preset) return preset;
  const base = new THREE.Color(fallbackHex || "#1d1d1f");
  const darker = base.clone().multiplyScalar(0.84);
  const lighter = base.clone().lerp(new THREE.Color("#ffffff"), 0.12);
  return {
    back: `#${base.getHexString()}`,
    bump: `#${darker.getHexString()}`,
    frame: `#${lighter.getHexString()}`,
    trim: `#${base.getHexString()}`,
    metalness: 0.8,
    roughness: 0.3,
  };
}

interface ColorableModelProps {
  model3d: Device3DModel;
  duoPose: 0 | 2;
  colorId: string;
  colorHex: string;
  stateRef: React.RefObject<Detail3DState>;
  onReady: () => void;
}

function ColorableDeviceModel({ model3d, duoPose, colorId, colorHex, stateRef, onReady }: ColorableModelProps) {
  const url = MODEL_PATHS[model3d];
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);
  const notified = useRef(false);
  const ip14TexCacheRef = useRef<Map<string, THREE.CanvasTexture>>(new Map());

  const { clonedScene, matGroups } = useMemo(() => {
    const clone = scene.clone(true);
    const groups = {
      back: [] as THREE.MeshStandardMaterial[],
      bump: [] as THREE.MeshStandardMaterial[],
      frame: [] as THREE.MeshStandardMaterial[],
      trim: [] as THREE.MeshStandardMaterial[],
      atlas: [] as THREE.MeshStandardMaterial[],
    };

    clone.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = false;
      mesh.receiveShadow = false;

      const srcMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const nextMats = srcMats.map((raw) => {
        if (!raw) return raw;
        const m = raw.clone() as THREE.MeshStandardMaterial;
        if ("envMapIntensity" in m) m.envMapIntensity = 1.35;

        if (model3d === "iphone-11") {
          if (IPHONE11_BACK.has(m.name)) {
            m.map = null;
            m.roughness = m.name === "cpCRQJEjwskJfrh" ? 0.18 : 0.28;
            m.metalness = 0.08;
            groups.back.push(m);
          } else if (IPHONE11_COAT.has(m.name)) {
            m.map = null;
            m.transparent = true;
            m.opacity = 0.32;
            m.roughness = m.name === "zxfwxKHwauVfXRZ" ? 0.08 : 0.22;
            m.metalness = 0.18;
            groups.back.push(m);
          } else if (IPHONE11_BUMP.has(m.name)) {
            m.map = null;
            m.roughness = 0.44;
            m.metalness = 0.35;
            groups.bump.push(m);
          } else if (IPHONE11_FRAME.has(m.name)) {
            m.map = null;
            groups.frame.push(m);
          } else if (IPHONE11_TRIM.has(m.name)) {
            m.map = null;
            m.roughness = 0.12;
            m.metalness = 0.72;
            groups.trim.push(m);
          }
        } else if (model3d === "iphone-12-pro") {
          if (IPHONE12_BACK.has(m.name)) {
            m.map = null;
            m.roughness = 0.42;
            m.metalness = 0.24;
            groups.back.push(m);
          } else if (IPHONE12_BUMP.has(m.name)) {
            m.map = null;
            m.roughness = m.name === "Antenna" ? 0.68 : 0.18;
            m.metalness = m.name === "Antenna" ? 0.18 : 0.42;
            groups.bump.push(m);
          } else if (IPHONE12_FRAME.has(m.name)) {
            m.map = null;
            groups.frame.push(m);
          } else if (IPHONE12_TRIM.has(m.name)) {
            m.map = null;
            m.roughness = 0.08;
            m.metalness = 0.92;
            groups.trim.push(m);
          }
        } else if (model3d === "iphone-13-pro-max") {
          if (IPHONE13_BACK.has(m.name)) {
            m.map = null;
            m.roughness = 0.44;
            m.metalness = 0.24;
            groups.back.push(m);
          } else if (IPHONE13_BUMP.has(m.name)) {
            m.map = null;
            m.roughness = m.name === "Antenna" ? 0.7 : 0.14;
            m.metalness = m.name === "Antenna" ? 0.18 : 0.4;
            groups.bump.push(m);
          } else if (m.name === "Glass") {
            m.transparent = true;
            m.opacity = 0.08;
            m.roughness = 0.08;
            groups.bump.push(m);
          } else if (IPHONE13_FRAME.has(m.name)) {
            m.map = null;
            groups.frame.push(m);
          } else if (IPHONE13_TRIM.has(m.name)) {
            m.map = null;
            m.roughness = 0.08;
            m.metalness = 0.92;
            groups.trim.push(m);
          }
        } else if (model3d === "iphone-14-pro") {
          // Força sólido opaco com depthWrite para impedir qualquer vazamento das câmeras na tela
          m.transparent = false;
          m.depthWrite = true;
          if (m.map) {
            m.userData.originalMap = m.map;
            groups.atlas.push(m);
          }
        } else if (model3d === "iphone-15-pro") {
          if (IPHONE15_BACK.has(m.name)) {
            m.map = null;
            m.roughness = 0.42;
            m.metalness = 0.22;
            groups.back.push(m);
          } else if (IPHONE15_BUMP.has(m.name)) {
            m.map = null;
            m.roughness = m.name === "bCgzXjHOanGdTFV" ? 0.14 : 0.24;
            m.metalness = m.name === "bCgzXjHOanGdTFV" ? 0.18 : 0.32;
            groups.bump.push(m);
          } else if (m.name === IPHONE15_GLASS_COAT) {
            m.map = null;
            m.transparent = true;
            m.roughness = 0.08;
            m.metalness = 0.14;
            if (mesh.name === "Object_45") {
              m.opacity = 0.22;
              groups.bump.push(m);
            } else {
              m.opacity = 0.3;
              groups.trim.push(m);
            }
          } else if (IPHONE15_FRAME.has(m.name)) {
            m.map = null;
            groups.frame.push(m);
          } else if (IPHONE15_TRIM.has(m.name)) {
            m.map = null;
            groups.trim.push(m);
          }
        } else if (model3d === "iphone-16-pro-max") {
          if (IPHONE16_BACK.has(m.name)) {
            m.map = null;
            m.roughness = 0.4;
            m.metalness = 0.16;
            groups.back.push(m);
          } else if (IPHONE16_FRAME.has(m.name)) {
            m.map = null;
            groups.frame.push(m);
          } else if (IPHONE16_TRIM.has(m.name)) {
            m.map = null;
            m.roughness = 0.12;
            m.metalness = 0.42;
            groups.trim.push(m);
          }
        } else if (model3d === "iphone-17-pro") {
          if (IPHONE17_BACK.has(m.name)) {
            m.map = null;
            m.roughness = 0.38;
            m.metalness = 0.12;
            groups.back.push(m);
          } else if (IPHONE17_BUMP.has(m.name)) {
            m.map = null;
            m.roughness = 0.5;
            m.metalness = 0.22;
            groups.bump.push(m);
          } else if (IPHONE17_FRAME.has(m.name)) {
            m.map = null;
            groups.frame.push(m);
          } else if (IPHONE17_TRIM.has(m.name)) {
            m.map = null;
            m.roughness = 0.12;
            m.metalness = 0.36;
            groups.trim.push(m);
          }
        } else if (model3d === "iphone-18-pro-max") {
          if (IPHONE18_BACK.has(m.name)) {
            m.map = null;
            m.roughness = 0.34;
            m.metalness = 0.18;
            groups.back.push(m);
          } else if (IPHONE18_FRAME.has(m.name)) {
            m.map = null;
            groups.frame.push(m);
          } else if (IPHONE18_TRIM.has(m.name)) {
            m.map = null;
            m.roughness = 0.14;
            m.metalness = 0.45;
            groups.trim.push(m);
          }
        } else if (model3d === "iphone-duo") {
          if (DUO_BACK.has(m.name)) {
            m.map = null;
            m.roughness = 0.38;
            m.metalness = 0.25;
            groups.back.push(m);
          } else if (DUO_FRAME.has(m.name)) {
            m.map = null;
            groups.frame.push(m);
          }
        }

        m.needsUpdate = true;
        return m;
      });

      mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
    });

    return { clonedScene: clone, matGroups: groups };
  }, [scene, model3d]);

  // Normaliza escala e centraliza exatamente na origem local (imune à rotação do grupo pai)
  useEffect(() => {
    clonedScene.scale.setScalar(1);
    clonedScene.position.set(0, 0, 0);

    let targetNode: THREE.Object3D = clonedScene;
    if (model3d === "iphone-duo") {
      const rootNode = clonedScene.getObjectByName("GLTF_SceneRootNode");
      if (rootNode) {
        rootNode.children.forEach((child, idx) => {
          child.visible = idx === duoPose;
        });
        if (rootNode.children[duoPose]) {
          targetNode = rootNode.children[duoPose];
        }
      }
    }

    const box = computeLocalBounds(clonedScene, targetNode);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 0.16;
    const desiredSize = model3d === "iphone-duo" && duoPose === 2 ? 0.146 : TARGET_SIZES[model3d];
    const scale = desiredSize / maxDim;

    clonedScene.scale.setScalar(scale);
    clonedScene.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  }, [clonedScene, model3d, duoPose]);

  const palette = useMemo(() => resolvePalette(colorId, colorHex), [colorId, colorHex]);

  const targetColors = useMemo(
    () => ({
      back: new THREE.Color(palette.back),
      bump: new THREE.Color(palette.bump),
      frame: new THREE.Color(palette.frame),
      trim: new THREE.Color(palette.trim),
      metalness: palette.metalness,
      roughness: palette.roughness,
    }),
    [palette],
  );

  // Troca de cor via CanvasTexture isolada no atlas do iPhone 14 Pro (mantém tela/lentes 100% preservadas)
  useEffect(() => {
    if (model3d !== "iphone-14-pro" || matGroups.atlas.length === 0) return;
    const cache = ip14TexCacheRef.current;
    matGroups.atlas.forEach((mat) => {
      const originalMap = mat.userData.originalMap as THREE.Texture | undefined;
      if (!originalMap) return;
      if (colorId === "preto-espacial") {
        mat.map = originalMap;
        mat.needsUpdate = true;
        return;
      }
      let tinted = cache.get(colorId);
      if (!tinted) {
        const built = buildIPhone14TintedTexture(originalMap, palette);
        if (built) {
          cache.set(colorId, built);
          tinted = built;
        }
      }
      if (tinted) {
        mat.map = tinted;
        mat.needsUpdate = true;
      }
    });
  }, [model3d, matGroups, colorId, palette]);

  // Aplica a cor inicial imediatamente no 1º frame sem flash
  useEffect(() => {
    matGroups.back.forEach((m) => m.color.copy(targetColors.back));
    matGroups.bump.forEach((m) => m.color.copy(targetColors.bump));
    matGroups.frame.forEach((m) => {
      m.color.copy(targetColors.frame);
      m.metalness = targetColors.metalness;
      m.roughness = targetColors.roughness;
    });
    matGroups.trim.forEach((m) => m.color.copy(targetColors.trim));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matGroups]);

  // Descarta apenas materiais clonados e texturas dinâmicas (nunca mesh.geometry do cache useGLTF)
  useEffect(() => {
    const cache = ip14TexCacheRef.current;
    return () => {
      cache.forEach((tex) => tex.dispose());
      cache.clear();
      clonedScene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m?.dispose?.());
        }
      });
    };
  }, [clonedScene]);

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!notified.current) {
      notified.current = true;
      onReady();
    }

    const delta = Math.min(rawDelta, 0.05);
    const s = stateRef.current;

    // Interpolação suave em tempo real da cor em todas as peças (traseira, plateau de câmeras, aro e maçã)
    const colorSpeed = 1 - Math.exp(-8.5 * delta);
    matGroups.back.forEach((m) => m.color.lerp(targetColors.back, colorSpeed));
    matGroups.bump.forEach((m) => m.color.lerp(targetColors.bump, colorSpeed));
    matGroups.frame.forEach((m) => {
      m.color.lerp(targetColors.frame, colorSpeed);
      m.metalness = THREE.MathUtils.damp(m.metalness, targetColors.metalness, 8, delta);
      m.roughness = THREE.MathUtils.damp(m.roughness, targetColors.roughness, 8, delta);
    });
    matGroups.trim.forEach((m) => m.color.lerp(targetColors.trim, colorSpeed));

    // Movimento por preset (Costas / Frente / Perfil) ou inércia angular em rad/s (60/120/144Hz)
    if (!s.isDragging) {
      if (s.targetRotY !== null) {
        s.rotY = THREE.MathUtils.damp(s.rotY, s.targetRotY, 7, delta);
        if (Math.abs(s.rotY - s.targetRotY) < 0.005) s.targetRotY = null;
      } else if (Math.abs(s.velY) > 0.002) {
        s.rotY += s.velY * delta;
        s.velY *= Math.exp(-5 * delta);
      } else {
        s.velY = 0;
        s.rotY += delta * 0.14;
      }

      if (s.targetRotX !== null) {
        s.rotX = THREE.MathUtils.damp(s.rotX, s.targetRotX, 7, delta);
        if (Math.abs(s.rotX - s.targetRotX) < 0.005) s.targetRotX = null;
      } else if (Math.abs(s.velX) > 0.002) {
        s.rotX = THREE.MathUtils.clamp(s.rotX + s.velX * delta, -0.62, 0.62);
        s.velX *= Math.exp(-5 * delta);
      } else {
        s.velX = 0;
      }
    }

    const damp = s.isDragging ? 15 : 8.5;
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, s.rotY, damp, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, s.rotX, damp, delta);
    group.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.0022;
  });

  const initialRot = INITIAL_ROTATIONS[model3d];

  return (
    <group ref={groupRef} rotation={initialRot}>
      <primitive object={clonedScene} />
    </group>
  );
}

interface Device3DCanvasProps {
  model3d: Device3DModel;
  duoPose: 0 | 2;
  colorId: string;
  colorHex: string;
  active: boolean;
  stateRef: React.RefObject<Detail3DState>;
  onReady: () => void;
}

export default function Device3DCanvas({
  model3d,
  duoPose,
  colorId,
  colorHex,
  active,
  stateRef,
  onReady,
}: Device3DCanvasProps) {
  const dpr = useMemo(() => getRecommendedDpr(), []);
  const envRes = useMemo(() => getEnvResolution(), []);
  const camZ = model3d === "iphone-duo" ? 0.365 : 0.315;

  return (
    <Canvas
      className="detail-webgl-canvas"
      frameloop={active ? "always" : "never"}
      dpr={dpr}
      camera={{ position: [0, 0, camZ], fov: 34, near: 0.01, far: 10 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      aria-label="Visualizador 3D interativo do iPhone"
    >
      {/* Iluminação de estúdio 100% neutra (sem luz azul) para fidelidade real em todas as cores Apple */}
      <ambientLight intensity={0.56} color="#ffffff" />
      <directionalLight position={[1.8, 2.5, 2.8]} intensity={2.1} color="#ffffff" />
      <directionalLight position={[-1.6, 1.4, -1.8]} intensity={1.85} color="#ffffff" />
      <directionalLight position={[-1.4, 0.7, 1.8]} intensity={0.95} color="#f8f8f7" />
      <Environment resolution={envRes} frames={1}>
        <Lightformer form="rect" intensity={3.0} color="#ffffff" position={[0, 3.6, 2.2]} scale={[6.5, 2.8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3.2} color="#ffffff" position={[3.4, 0.3, 1.4]} scale={[1.2, 6.8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} color="#fafafa" position={[-3.4, 0.2, 1.2]} scale={[1.2, 6.2, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2.1} color="#ffffff" position={[1.0, 1.5, -3.2]} scale={[2.6, 2.6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.5} color="#f2f2f0" position={[0, -3.4, 1.6]} scale={[5.5, 2.4, 1]} target={[0, 0, 0]} />
      </Environment>

      <Suspense fallback={null}>
        <ColorableDeviceModel
          model3d={model3d}
          duoPose={duoPose}
          colorId={colorId}
          colorHex={colorHex}
          stateRef={stateRef}
          onReady={onReady}
        />
      </Suspense>
    </Canvas>
  );
}

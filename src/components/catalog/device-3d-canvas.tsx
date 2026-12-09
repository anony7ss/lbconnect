"use client";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { Device3DModel } from "@/types/catalog";
import { getEnvResolution, getRecommendedDpr } from "@/lib/webgl";

const MODEL_PATHS: Record<Device3DModel, string> = {
  "iphone-15-pro": "/models/iphone-15-pro.opt.glb",
  "iphone-17-pro": "/models/iphone-pro-silver.opt.glb",
  "iphone-duo": "/models/iphone-duo.opt.glb",
};

const TARGET_SIZES: Record<Device3DModel, number> = {
  "iphone-15-pro": 0.16,
  "iphone-17-pro": 0.16,
  "iphone-duo": 0.156,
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
 * Paletas reais calibradas sob iluminação de estúdio 100% neutra (sem dominante azul):
 * - iPhone 15 Pro: Titânio Preto, Titânio Natural, Titânio Azul, Titânio Branco
 * - iPhone 17 Pro / Pro Max: Prateado, Laranja-cósmico, Azul-intenso
 * - iPhone Duo: Prateado, Titânio Preto, Titânio Natural, Azul-intenso
 */
const FINISH_PALETTES: Record<string, FinishPalette> = {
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
  prateado: {
    back: "#e6e6e4",
    bump: "#d8d8d6",
    frame: "#dcdcd9",
    trim: "#f4f4f2",
    metalness: 0.84,
    roughness: 0.26,
  },
  "laranja-cosmico": {
    back: "#de6d33",
    bump: "#c95c24",
    frame: "#d4642c",
    trim: "#f08d58",
    metalness: 0.76,
    roughness: 0.3,
  },
  "azul-intenso": {
    back: "#233652",
    bump: "#1b2b42",
    frame: "#283e5d",
    trim: "#445f85",
    metalness: 0.8,
    roughness: 0.3,
  },
  preto: {
    back: "#1d1d1f",
    bump: "#161618",
    frame: "#262628",
    trim: "#38383b",
    metalness: 0.76,
    roughness: 0.35,
  },
  azul: {
    back: "#c8dcef",
    bump: "#b8cfe5",
    frame: "#b2cae0",
    trim: "#9ab6d1",
    metalness: 0.76,
    roughness: 0.27,
  },
};

// Mapeamentos exatos dos materiais de cada modelo GLB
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

const IPHONE17_BACK = new Set(["COLOUR_Silver_Backpanel"]);
const IPHONE17_FRAME = new Set([
  "COLOUR_Silver_Side_Panel",
  "COLOUR_Silver_Side_Panel_Gloss",
  "COLOUR_Silver_Aniso",
  "COLOUR_Silver_Antenna",
  "COLOUR_Silver_Button_Detail_Border",
  "COLOUR_Silver_Side_Button_Detail",
  "COLOUR_Silver_Screws",
  "BASE_Silver_Plastic",
]);
const IPHONE17_TRIM = new Set(["COLOUR_Silver_Apple"]);

const DUO_BACK = new Set(["apple-material"]);
const DUO_FRAME = new Set(["apple-material-sides", "apple-material-sides-lighter", "apple-material-sides-darker"]);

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

  const { clonedScene, matGroups } = useMemo(() => {
    const clone = scene.clone(true);
    const groups = {
      back: [] as THREE.MeshStandardMaterial[],
      bump: [] as THREE.MeshStandardMaterial[],
      frame: [] as THREE.MeshStandardMaterial[],
      trim: [] as THREE.MeshStandardMaterial[],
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

        if (model3d === "iphone-15-pro") {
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
        } else if (model3d === "iphone-17-pro") {
          if (IPHONE17_BACK.has(m.name)) {
            m.map = null;
            m.roughness = 0.34;
            m.metalness = 0.18;
            groups.back.push(m);
          } else if (IPHONE17_FRAME.has(m.name)) {
            m.map = null;
            groups.frame.push(m);
          } else if (IPHONE17_TRIM.has(m.name)) {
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

  const targetColors = useMemo(() => {
    const p = resolvePalette(colorId, colorHex);
    return {
      back: new THREE.Color(p.back),
      bump: new THREE.Color(p.bump),
      frame: new THREE.Color(p.frame),
      trim: new THREE.Color(p.trim),
      metalness: p.metalness,
      roughness: p.roughness,
    };
  }, [colorId, colorHex]);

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

  // Descarta apenas materiais clonados (nunca mesh.geometry, compartilhado no cache useGLTF)
  useEffect(() => {
    return () => {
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

  const initialRot: [number, number, number] =
    model3d === "iphone-17-pro"
      ? [-0.03, Math.PI * 1.14, 0]
      : model3d === "iphone-duo"
        ? [0.05, -0.36, 0]
        : [-0.04, Math.PI * 0.14, 0];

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
        toneMappingExposure: 1.22,
      }}
      aria-label="Visualizador 3D interativo do iPhone"
    >
      {/* Iluminação de estúdio 100% neutra (sem luz azul) para fidelidade real de Titânio Preto, Natural, Laranja e Prata */}
      <ambientLight intensity={0.56} color="#ffffff" />
      <directionalLight position={[1.8, 2.5, 2.8]} intensity={2.15} color="#ffffff" />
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

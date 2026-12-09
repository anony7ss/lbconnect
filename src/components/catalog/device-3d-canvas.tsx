"use client";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getEnvResolution, getRecommendedDpr } from "@/lib/webgl";

const MODEL_PATH = "/models/iphone-15-pro.opt.glb";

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

const FINISH_PALETTES: Record<string, FinishPalette> = {
  "titanio-preto": {
    back: "#27292e",
    bump: "#1d1f24",
    frame: "#31343a",
    trim: "#3d4047",
    metalness: 0.84,
    roughness: 0.34,
  },
  "titanio-natural": {
    back: "#b7b1a7",
    bump: "#9e988e",
    frame: "#aea89d",
    trim: "#8d877e",
    metalness: 0.86,
    roughness: 0.28,
  },
  "titanio-azul": {
    back: "#2e3c50",
    bump: "#232f41",
    frame: "#334359",
    trim: "#3e516b",
    metalness: 0.84,
    roughness: 0.32,
  },
  "titanio-branco": {
    back: "#eceae4",
    bump: "#dcd9d1",
    frame: "#dbd8d0",
    trim: "#c6c2b9",
    metalness: 0.82,
    roughness: 0.25,
  },
  preto: {
    back: "#222428",
    bump: "#1a1c20",
    frame: "#2a2d33",
    trim: "#383b42",
    metalness: 0.78,
    roughness: 0.35,
  },
  azul: {
    back: "#cfe0f0",
    bump: "#bdd2e6",
    frame: "#b5cbe0",
    trim: "#9eb8d2",
    metalness: 0.78,
    roughness: 0.27,
  },
};

const BACK_MATS = new Set(["oZRkkORNzkufnGD", "yhcAXNGcJWCqtIS"]);
const BUMP_MATS = new Set(["fkUApOHLQsMUdfd", "mcPrzcBUcdqUybC", "eHgELfGhsUorIYR"]);
const FRAME_MATS = new Set(["eShKpuMNVJTRrgg", "dxCVrUCvYhjVxqy", "yiDkEwDSyEhavuP", "KSIxMqttXxxmOYl"]);
const TRIM_MATS = new Set(["dwrMminMXjXXeek"]);

function resolvePalette(colorId: string, fallbackHex: string): FinishPalette {
  const preset = FINISH_PALETTES[colorId];
  if (preset) return preset;
  const base = new THREE.Color(fallbackHex || "#27292e");
  const darker = base.clone().multiplyScalar(0.8);
  const lighter = base.clone().lerp(new THREE.Color("#ffffff"), 0.12);
  return {
    back: `#${base.getHexString()}`,
    bump: `#${darker.getHexString()}`,
    frame: `#${lighter.getHexString()}`,
    trim: `#${base.getHexString()}`,
    metalness: 0.82,
    roughness: 0.3,
  };
}

interface ColorableModelProps {
  colorId: string;
  colorHex: string;
  stateRef: React.RefObject<Detail3DState>;
  onReady: () => void;
}

function ColorableIPhoneModel({ colorId, colorHex, stateRef, onReady }: ColorableModelProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const groupRef = useRef<THREE.Group>(null);
  const notified = useRef(false);

  const { clonedScene, matGroups } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = new THREE.Vector3();
    box.getCenter(center);
    clone.position.sub(center);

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
        if ("envMapIntensity" in m) m.envMapIntensity = 1.45;

        if (BACK_MATS.has(m.name)) {
          m.map = null;
          m.roughness = 0.42;
          m.metalness = 0.25;
          groups.back.push(m);
        } else if (BUMP_MATS.has(m.name)) {
          m.map = null;
          m.roughness = 0.24;
          m.metalness = 0.35;
          groups.bump.push(m);
        } else if (FRAME_MATS.has(m.name)) {
          // Remove textura escura fixa do Black Titanium para permitir tingimento real de todas as cores
          m.map = null;
          groups.frame.push(m);
        } else if (TRIM_MATS.has(m.name)) {
          m.map = null;
          groups.trim.push(m);
        }
        m.needsUpdate = true;
        return m;
      });

      mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
    });

    return { clonedScene: clone, matGroups: groups };
  }, [scene]);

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

  // Aplica a cor inicial imediatamente sem flash preto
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

  // Descarta apenas materiais clonados (nunca mesh.geometry, que é compartilhado no cache useGLTF)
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

    // Interpolação suave em tempo real da cor do titânio e vidro traseiro
    const colorSpeed = 1 - Math.exp(-8 * delta);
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
        // Giro de vitrine ultra-sutil quando parado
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

  return (
    <group ref={groupRef} rotation={[-0.04, Math.PI * 0.16, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

interface Device3DCanvasProps {
  colorId: string;
  colorHex: string;
  active: boolean;
  stateRef: React.RefObject<Detail3DState>;
  onReady: () => void;
}

export default function Device3DCanvas({ colorId, colorHex, active, stateRef, onReady }: Device3DCanvasProps) {
  const dpr = useMemo(() => getRecommendedDpr(), []);
  const envRes = useMemo(() => getEnvResolution(), []);

  return (
    <Canvas
      className="detail-webgl-canvas"
      frameloop={active ? "always" : "never"}
      dpr={dpr}
      camera={{ position: [0, 0, 0.3], fov: 34, near: 0.01, far: 10 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.26,
      }}
      aria-label="Visualizador 3D interativo do iPhone"
    >
      <ambientLight intensity={0.48} color="#f5f8fc" />
      <directionalLight position={[1.7, 2.5, 2.8]} intensity={2.15} color="#ffffff" />
      <directionalLight position={[-1.6, 1.4, -1.8]} intensity={1.8} color="#ffffff" />
      <directionalLight position={[-1.2, 0.6, 1.5]} intensity={0.7} color="#0A83CD" />
      <Environment resolution={envRes} frames={1}>
        <Lightformer form="rect" intensity={3.1} color="#ffffff" position={[0, 3.6, 2.2]} scale={[6.5, 2.8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3.5} color="#ffffff" position={[3.4, 0.3, 1.4]} scale={[1.2, 6.8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.4} color="#f5f8ff" position={[-3.4, 0.2, 1.2]} scale={[1.2, 6.2, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2.2} color="#ffffff" position={[1.0, 1.5, -3.2]} scale={[2.6, 2.6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.5} color="#e5ecf4" position={[0, -3.4, 1.6]} scale={[5.5, 2.4, 1]} target={[0, 0, 0]} />
      </Environment>

      <Suspense fallback={null}>
        <ColorableIPhoneModel colorId={colorId} colorHex={colorHex} stateRef={stateRef} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL_PATH);

"use client";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getEnvResolution, getRecommendedDpr } from "@/lib/webgl";

export type ShowcaseModelId = "silver" | "duo";

export interface ShowcaseDragRef {
  rotY: number;
  rotX: number;
  velY: number;
  velX: number;
  isDragging: boolean;
}

const MODEL_URLS: Record<ShowcaseModelId, string> = {
  silver: "/models/iphone-pro-silver.opt.glb",
  duo: "/models/iphone-duo.opt.glb",
};

const DEFAULT_POSES: Record<ShowcaseModelId, { rotY: number; rotX: number; rotZ: number; targetSize: number }> = {
  // Silver Pro Max: costas em ângulo 3/4 mostrando o plateau de câmeras e acabamento prata
  silver: { rotY: Math.PI * 1.16, rotX: -0.03, rotZ: 0.04, targetSize: 0.16 },
  // iPhone Duo: dobra escultórica em V mostrando traseira branca + tela iOS interna
  duo: { rotY: -0.38, rotX: 0.06, rotZ: -0.02, targetSize: 0.158 },
};

function ShowcaseLights({ theme }: { theme: "light" | "dark" }) {
  const isDark = theme === "dark";
  const envRes = useMemo(() => getEnvResolution(), []);
  return (
    <>
      <ambientLight intensity={isDark ? 0.48 : 0.6} color="#f2f6fb" />
      <directionalLight position={[1.8, 2.4, 2.8]} intensity={isDark ? 2.45 : 2.1} color="#ffffff" />
      {/* Rim cirúrgico azul LB CONNECT no contorno metálico */}
      <directionalLight position={[-1.4, 0.9, 1.6]} intensity={isDark ? 1.55 : 0.95} color="#0A83CD" />
      <directionalLight position={[-1.9, 1.9, -1.8]} intensity={isDark ? 2.35 : 1.7} color="#ffffff" />
      <Environment resolution={envRes} frames={1}>
        <Lightformer
          form="rect"
          intensity={isDark ? 2.5 : 2.1}
          color="#ffffff"
          position={[0, 4.5, 2.4]}
          scale={[8, 4.5, 1]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 2.1 : 1.7}
          color="#f8fbff"
          position={[-4.5, 0.8, 2]}
          scale={[3.2, 6, 1]}
          rotation={[0, Math.PI / 2.4, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 1.7 : 1.15}
          color="#d8ecfc"
          position={[4.5, 0.4, 1.4]}
          scale={[2.6, 5.4, 1]}
          rotation={[0, -Math.PI / 2.4, 0]}
        />
        <Lightformer
          form="ring"
          intensity={isDark ? 1.5 : 1.1}
          color="#ffffff"
          position={[0, 0.6, -4]}
          scale={[5, 5, 1]}
        />
      </Environment>
    </>
  );
}

interface ModelMeshProps {
  model: ShowcaseModelId;
  duoPose: 0 | 2;
  dragRef: React.RefObject<ShowcaseDragRef>;
  onReady: () => void;
}

function ShowcaseModel({ model, duoPose, dragRef, onReady }: ModelMeshProps) {
  const url = MODEL_URLS[model];
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);
  const notified = useRef(false);
  const preset = DEFAULT_POSES[model];

  const normalized = useMemo(() => {
    const clone = scene.clone(true);

    if (model === "duo") {
      const rootNode = clone.getObjectByName("GLTF_SceneRootNode");
      if (rootNode) {
        rootNode.children.forEach((child, idx) => {
          child.visible = idx === duoPose;
        });
      }
    }

    clone.updateMatrixWorld(true);
    const box = new THREE.Box3();
    if (model === "duo") {
      const rootNode = clone.getObjectByName("GLTF_SceneRootNode");
      const activeChild = rootNode?.children[duoPose];
      if (activeChild) {
        box.setFromObject(activeChild);
      } else {
        box.setFromObject(clone);
      }
    } else {
      box.setFromObject(clone);
    }

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 0.16;
    const scale = preset.targetSize / maxDim;

    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (m && "envMapIntensity" in m) {
            (m as THREE.MeshStandardMaterial).envMapIntensity = model === "silver" ? 1.38 : 1.25;
          }
        });
      }
    });

    return clone;
  }, [scene, model, duoPose, preset.targetSize]);

  useEffect(() => {
    return () => {
      normalized.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m?.dispose?.());
        }
      });
    };
  }, [normalized]);

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!notified.current) {
      notified.current = true;
      onReady();
    }

    const delta = Math.min(rawDelta, 0.05);
    const d = dragRef.current;

    if (!d.isDragging) {
      if (Math.abs(d.velY) > 0.002 || Math.abs(d.velX) > 0.002) {
        d.rotY += d.velY * delta;
        d.rotX = THREE.MathUtils.clamp(d.rotX + d.velX * delta, -0.58, 0.58);
        const decay = Math.exp(-5.2 * delta);
        d.velY *= decay;
        d.velX *= decay;
      } else {
        d.velY = 0;
        d.velX = 0;
      }
    }

    const t = state.clock.elapsedTime;
    const idleSway = d.isDragging ? 0 : Math.sin(t * 0.72) * 0.14;
    const breatheY = d.isDragging ? 0 : Math.sin(t * 1.45) * 0.0026;

    const targetY = preset.rotY + d.rotY + idleSway;
    const targetX = THREE.MathUtils.clamp(preset.rotX + d.rotX, -0.62, 0.62);
    const damp = d.isDragging ? 14 : 7.5;

    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetY, damp, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetX, damp, delta);
    group.rotation.z = THREE.MathUtils.damp(group.rotation.z, preset.rotZ, 6, delta);
    group.position.y = THREE.MathUtils.damp(group.position.y, breatheY, 6, delta);
  });

  return (
    <group ref={groupRef} rotation={[preset.rotX, preset.rotY, preset.rotZ]}>
      <primitive object={normalized} />
    </group>
  );
}

interface Showcase3DCanvasProps {
  model: ShowcaseModelId;
  duoPose: 0 | 2;
  theme: "light" | "dark";
  active: boolean;
  dragRef: React.RefObject<ShowcaseDragRef>;
  onReady: () => void;
}

export default function Showcase3DCanvas({
  model,
  duoPose,
  theme,
  active,
  dragRef,
  onReady,
}: Showcase3DCanvasProps) {
  const dpr = useMemo(() => getRecommendedDpr(), []);
  const camZ = model === "duo" ? 0.34 : 0.315;

  return (
    <Canvas
      className="showcase-3d-canvas"
      frameloop={active ? "always" : "never"}
      dpr={dpr}
      camera={{ position: [0, 0, camZ], fov: 34, near: 0.01, far: 10 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: theme === "dark" ? 1.2 : 1.18,
      }}
      aria-hidden="true"
    >
      <ShowcaseLights theme={theme} />
      <Suspense fallback={null}>
        <ShowcaseModel model={model} duoPose={duoPose} dragRef={dragRef} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

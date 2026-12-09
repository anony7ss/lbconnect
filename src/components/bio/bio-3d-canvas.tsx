"use client";
import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";

const MODEL_PATH = "/models/iphone-15-pro.opt.glb";

export interface Bio3DState {
  rotY: number;
  rotX: number;
  velY: number;
  velX: number;
  isDragging: boolean;
}

interface BioModelProps {
  stateRef: React.RefObject<Bio3DState>;
  onReady: () => void;
}

/**
 * Modelo 3D ultraleve do iPhone 15 Pro dedicado à página /bio:
 * - Reutiliza o cache global useGLTF sem descartar geometrias compartilhadas
 * - Inércia angular em rad/s (60/120/144Hz) + giro vitrine sutil quando parado
 */
function BioIPhoneModel({ stateRef, onReady }: BioModelProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const groupRef = useRef<THREE.Group>(null);
  const notified = useRef(false);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = new THREE.Vector3();
    box.getCenter(center);
    clone.position.sub(center);

    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (m && "envMapIntensity" in m) {
            (m as THREE.MeshStandardMaterial).envMapIntensity = 1.38;
          }
        });
      }
    });
    return clone;
  }, [scene]);

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!notified.current) {
      notified.current = true;
      onReady();
    }

    const delta = Math.min(rawDelta, 0.05);
    const s = stateRef.current;

    if (!s.isDragging) {
      if (Math.abs(s.velY) > 0.002 || Math.abs(s.velX) > 0.002) {
        s.rotY += s.velY * delta;
        s.rotX = THREE.MathUtils.clamp(s.rotX + s.velX * delta, -0.52, 0.52);
        const decay = Math.exp(-5.2 * delta);
        s.velY *= decay;
        s.velX *= decay;
      } else {
        s.velY = 0;
        s.velX = 0;
        s.rotY += delta * 0.34;
      }
    }

    const damp = s.isDragging ? 15 : 8.5;
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, s.rotY, damp, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, s.rotX, damp, delta);
    group.position.y = Math.sin(state.clock.elapsedTime * 1.6) * 0.0026;
  });

  return (
    <group ref={groupRef} rotation={[-0.04, Math.PI * 0.14, 0.05]}>
      <primitive object={clonedScene} />
    </group>
  );
}

interface Bio3DCanvasProps {
  active: boolean;
  stateRef: React.RefObject<Bio3DState>;
  onReady: () => void;
}

export default function Bio3DCanvas({ active, stateRef, onReady }: Bio3DCanvasProps) {
  return (
    <Canvas
      className="bio-3d-canvas"
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.25]}
      camera={{ position: [0, 0, 0.32], fov: 35, near: 0.01, far: 10 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.55} color="#f5f8fc" />
      <directionalLight position={[1.8, 2.4, 2.6]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-1.4, 0.9, 1.6]} intensity={1.05} color="#0A83CD" />
      <directionalLight position={[-1.8, 1.6, -1.8]} intensity={1.7} color="#ffffff" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[0, 3.6, 2.2]} scale={[6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.8} color="#ffffff" position={[3.4, 0.2, 1.4]} scale={[1.4, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.0} color="#dceefc" position={[-3.4, 0.2, 1.2]} scale={[1.4, 5.5, 1]} target={[0, 0, 0]} />
      </Environment>

      <Suspense fallback={null}>
        <BioIPhoneModel stateRef={stateRef} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL_PATH);

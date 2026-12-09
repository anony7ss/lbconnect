"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { HeroStageState } from "./hero-stage-state";

const MODEL_PATH = "/models/iphone-15-pro.opt.glb";

interface IPhoneModelProps {
  stateRef: React.RefObject<HeroStageState>;
  onReady?: () => void;
}

/**
 * Modelo 3D real do iPhone 15 Pro (Titânio Preto).
 * Interativo por arraste (mouse e touch 360° com inércia física) + coreografia de scroll.
 * - Tela OLED orientada em -Z (rotation.y = Math.PI para frente)
 * - Traseira / módulo triplo de câmeras orientado em +Z (rotation.y = 0)
 */
export function IPhoneModel({ stateRef, onReady }: IPhoneModelProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const groupRef = useRef<THREE.Group>(null);
  const notified = useRef(false);

  const normalizedScene = useMemo(() => {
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
            (m as THREE.MeshStandardMaterial).envMapIntensity = 1.4;
          }
        });
      }
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    return () => {
      normalizedScene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m?.dispose?.());
        }
      });
    };
  }, [normalizedScene]);

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!notified.current) {
      notified.current = true;
      onReady?.();
    }

    const delta = Math.min(rawDelta, 0.05);
    const s = stateRef.current;

    // Aplica inércia angular em rad/s (100% consistente em 60Hz, 120Hz e 144Hz)
    if (!s.isDragging) {
      if (Math.abs(s.dragVelY) > 0.002 || Math.abs(s.dragVelX) > 0.002) {
        s.dragRotY += s.dragVelY * delta;
        s.dragRotX = THREE.MathUtils.clamp(s.dragRotX + s.dragVelX * delta, -0.58, 0.58);
        const decay = Math.exp(-5.2 * delta);
        s.dragVelY *= decay;
        s.dragVelX *= decay;
      } else {
        s.dragVelY = 0;
        s.dragVelX = 0;
      }
    }

    const rotProgress = THREE.MathUtils.smoothstep(s.progress, 0.12, 0.78);
    const settleProgress = THREE.MathUtils.smoothstep(s.progress, 0.68, 1.0);

    // Inicia de COSTAS (alinhado 1:1 ao final do Preloader) e gira para Perfil -> Frente OLED no scroll
    const startRotY = Math.PI * 0.14;
    const endRotY = Math.PI * 0.84;
    const baseRotY = THREE.MathUtils.lerp(startRotY, endRotY, rotProgress);

    const baseRotX = THREE.MathUtils.lerp(-0.04, 0.07, rotProgress);
    const baseRotZ = THREE.MathUtils.lerp(0.04, -0.055, rotProgress);

    const hoverY = s.isMobile || s.isReduced || s.isDragging ? 0 : s.pointerX * 0.18;
    const hoverX = s.isMobile || s.isReduced || s.isDragging ? 0 : s.pointerY * 0.09;

    const targetRotY = baseRotY + s.dragRotY + hoverY;
    const targetRotX = THREE.MathUtils.clamp(baseRotX + s.dragRotX + hoverX, -0.68, 0.68);

    const breathe = s.isReduced || s.isDragging ? 0 : Math.sin(state.clock.elapsedTime * 1.45) * 0.0026;
    const targetPosX = s.isMobile ? 0 : THREE.MathUtils.lerp(0, -0.018, settleProgress);
    const targetPosY = breathe + THREE.MathUtils.lerp(0.002, -0.004, rotProgress);

    const dampSpeed = s.isDragging ? 14 : s.isMobile ? 8 : 5.5;
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, dampSpeed, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, dampSpeed, delta);
    group.rotation.z = THREE.MathUtils.damp(group.rotation.z, baseRotZ, dampSpeed, delta);
    group.position.x = THREE.MathUtils.damp(group.position.x, targetPosX, dampSpeed, delta);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetPosY, dampSpeed, delta);

    const baseCamZ = s.isMobile ? 0.34 : 0.31;
    const closeCamZ = s.isMobile ? 0.31 : 0.275;
    const targetCamZ = THREE.MathUtils.lerp(baseCamZ, closeCamZ, Math.sin(rotProgress * Math.PI));
    state.camera.position.setZ(THREE.MathUtils.damp(state.camera.position.z, targetCamZ, 4.5, delta));
  });

  return (
    <group ref={groupRef} rotation={[-0.04, Math.PI * 0.14, 0.04]}>
      <primitive object={normalizedScene} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);

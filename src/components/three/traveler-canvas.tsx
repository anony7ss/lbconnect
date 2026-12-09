"use client";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getRecommendedDpr } from "@/lib/webgl";
import type { HeroStageState } from "./hero-stage-state";
import { StudioLights } from "./studio-lights";

const MODEL_PATH = "/models/iphone-15-pro.opt.glb";
const MODEL_REAL_HEIGHT = 0.16;

type SlotName = "hero" | "manifesto" | "anatomy";

interface CachedSlot {
  name: SlotName;
  docX: number;
  docY: number;
  height: number;
  /** ScrollY em que o slot fica centralizado na tela */
  centerScrollY: number;
}

interface SlotPose {
  rotY: number;
  rotX: number;
  rotZ: number;
  scaleFactor: number;
}

const SLOT_POSES: Record<SlotName, SlotPose> = {
  hero: { rotY: Math.PI * 0.14, rotX: -0.04, rotZ: 0.04, scaleFactor: 0.92 },
  manifesto: { rotY: Math.PI * 0.84, rotX: 0.05, rotZ: -0.08, scaleFactor: 0.86 },
  anatomy: { rotY: Math.PI * 0.12, rotX: 0.02, rotZ: 0.05, scaleFactor: 0.86 },
};

interface HeroMetrics {
  endScrollY: number;
  stickyCenterX: number;
  stickyCenterY: number;
  stickyH: number;
  heroDocY: number;
  isSticky: boolean;
}

interface TravelerSceneProps {
  stateRef: React.RefObject<HeroStageState>;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  revealRef: React.RefObject<{ factor: number }>;
  slotsRef: React.RefObject<Partial<Record<SlotName, CachedSlot>>>;
  heroMetricsRef: React.RefObject<HeroMetrics>;
  onReady: () => void;
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smooth(t: number) {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Núcleo 3D contínuo (Desktop):
 * Desce fisicamente do Hero -> Manifesto -> (desaparece sobre Destaques) -> Anatomy (anéis pretos)
 * -> (desaparece sobre Universo) -> Assistência -> (desaparece sobre Localização) -> Final CTA.
 * Zero React setState por frame; projeção exata por frustum da câmera para qualquer resolução 1024..2560px.
 */
function TravelerModel({
  stateRef,
  wrapperRef,
  revealRef,
  slotsRef,
  heroMetricsRef,
  onReady,
}: TravelerSceneProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const groupRef = useRef<THREE.Group>(null);
  const notified = useRef(false);
  const currentOpacity = useRef(0);
  const lastScrollY = useRef(-1);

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
            (m as THREE.MeshStandardMaterial).envMapIntensity = 1.42;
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
      onReady();
    }

    const delta = Math.min(rawDelta, 0.05);
    const s = stateRef.current;
    // Usa dimensões reais do canvas R3F (imune à barra de endereço retrátil no iOS/Android)
    const vw = state.size.width || window.innerWidth;
    const vh = state.size.height || window.innerHeight;
    const sy = window.scrollY;
    const cam = state.camera as THREE.PerspectiveCamera;
    const camZ = cam.position.z;
    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * camZ;
    const visW = visH * (vw / Math.max(1, vh));

    const hm = heroMetricsRef.current;
    const slots = slotsRef.current;
    const heroEnd = Math.max(1, hm.endScrollY);
    const heroP = clamp01(sy / heroEnd);
    s.progress = heroP;

    // Inércia angular em rad/s (100% independente de 60Hz, 120Hz ou 144Hz)
    if (!s.isDragging) {
      if (sy <= heroEnd + 60) {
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
      } else {
        s.dragRotY = THREE.MathUtils.damp(s.dragRotY, 0, 3.2, delta);
        s.dragRotX = THREE.MathUtils.damp(s.dragRotX, 0, 3.2, delta);
        s.dragVelY = 0;
        s.dragVelX = 0;
      }
    }

    // Valores padrão (Hero sticky ou fallback não-sticky em telas muito baixas)
    let sx = hm.stickyCenterX || vw * 0.5;
    let screenY = hm.isSticky ? hm.stickyCenterY || vh * 0.5 : hm.heroDocY - sy;
    let targetPxH = (hm.stickyH || Math.min(540, vh * 0.58)) * SLOT_POSES.hero.scaleFactor;

    const rotHero = THREE.MathUtils.smoothstep(heroP, 0.1, 0.82);
    // Chega já de COSTAS (alinhado 1:1 ao final do Preloader) e gira para Perfil -> Frente OLED no scroll!
    let rotY = THREE.MathUtils.lerp(Math.PI * 0.14, Math.PI * 0.84, rotHero);
    let rotX = THREE.MathUtils.lerp(-0.04, 0.07, rotHero);
    let rotZ = THREE.MathUtils.lerp(0.04, -0.055, rotHero);
    let opacity = 1;

    const man = slots.manifesto;
    const ana = slots.anatomy;

    // 1. HERO -> MANIFESTO: descida física contínua através da onda e do marquee!
    if (sy <= heroEnd) {
      // Dentro do Hero sticky
      const hoverY = s.isDragging || s.isReduced ? 0 : s.pointerX * 0.18;
      const hoverX = s.isDragging || s.isReduced ? 0 : s.pointerY * 0.08;
      rotY += s.dragRotY + hoverY;
      rotX = THREE.MathUtils.clamp(rotX + s.dragRotX + hoverX, -0.68, 0.68);
    } else if (man && sy <= man.centerScrollY + vh * 0.55) {
      const span = Math.max(120, man.centerScrollY - heroEnd);
      const t = smooth((sy - heroEnd) / span);
      const manScreenY = man.docY - sy;

      if (sy <= man.centerScrollY) {
        // Viagem curva do centro do Hero até a coluna esquerda do Manifesto
        sx = THREE.MathUtils.lerp(hm.stickyCenterX, man.docX, t);
        screenY = THREE.MathUtils.lerp(hm.stickyCenterY, manScreenY, t) - Math.sin(t * Math.PI) * 26;
        targetPxH = THREE.MathUtils.lerp(hm.stickyH, man.height * SLOT_POSES.manifesto.scaleFactor, t);
        // Rotação dramática durante a descida atravessando a onda preta (Frente OLED -> Costas Titânio)
        rotY = THREE.MathUtils.lerp(Math.PI * 0.84, Math.PI * 0.16, t) + s.dragRotY;
        rotX = THREE.MathUtils.lerp(0.07, -0.05, t) + s.dragRotX;
        rotZ = THREE.MathUtils.lerp(-0.055, -0.09, t);
      } else {
        // Acompanha o Manifesto e some suavemente antes dos 4 cards de Destaques
        const exitT = clamp01((sy - man.centerScrollY) / (vh * 0.52));
        sx = man.docX;
        screenY = manScreenY;
        targetPxH = man.height * SLOT_POSES.manifesto.scaleFactor * THREE.MathUtils.lerp(1, 0.82, exitT);
        rotY = SLOT_POSES.manifesto.rotY + Math.PI * 0.12 + exitT * 0.65;
        rotX = SLOT_POSES.manifesto.rotX;
        rotZ = SLOT_POSES.manifesto.rotZ - exitT * 0.08;
        opacity = 1 - smooth((exitT - 0.18) / 0.72);
      }
    } else if (ana) {
      // 2. EXPERIÊNCIA LB (Fios e Setas): pousa no centro entre os 4 fios e encerra suavemente ao sair
      const slotScreenY = ana.docY - sy;
      const signed = (slotScreenY - vh * 0.5) / vh;
      const dist = Math.abs(signed);

      if (dist < 0.78) {
        const vis = 1 - smooth((dist - 0.28) / 0.46);
        sx = ana.docX;
        screenY = slotScreenY;
        targetPxH = ana.height * SLOT_POSES.anatomy.scaleFactor * THREE.MathUtils.lerp(0.84, 1.02, vis);
        rotY = SLOT_POSES.anatomy.rotY - signed * 0.95;
        rotX = SLOT_POSES.anatomy.rotX + signed * 0.12;
        rotZ = SLOT_POSES.anatomy.rotZ + signed * 0.1;
        opacity = vis;
      } else {
        opacity = 0;
      }
    } else {
      opacity = 0;
    }

    // Entrada cinematográfica dos 2s no Hero (revealRef.current.factor: 0 -> 1)
    const rev = revealRef.current.factor;
    const finalOpacity = opacity * rev;

    // Detecta primeiro frame ou flick muito rápido (subir/descer rápido no mobile) para não atrasar nem deixar vazio
    const fastJump = lastScrollY.current < 0 || Math.abs(sy - lastScrollY.current) > vh * 0.35;
    lastScrollY.current = sy;

    // Aplica opacidade + visibility direto no wrapper CSS (zero fantasma residual após #experiencia)
    const rawDamp = fastJump ? finalOpacity : THREE.MathUtils.damp(currentOpacity.current, finalOpacity, 14, delta);
    const dampOpacity = finalOpacity <= 0.005 && rawDamp < 0.025 ? 0 : rawDamp;
    currentOpacity.current = dampOpacity;
    if (wrapperRef.current) {
      if (dampOpacity <= 0.004) {
        wrapperRef.current.style.opacity = "0";
        wrapperRef.current.style.visibility = "hidden";
      } else {
        wrapperRef.current.style.visibility = "visible";
        wrapperRef.current.style.opacity = String(Math.min(1, dampOpacity));
      }
    }

    // Projeta coordenadas de tela (sx, screenY) + altura em pixels para coordenadas de mundo Three.js
    const worldX = (sx / Math.max(1, vw) - 0.5) * visW;
    const breathe = s.isReduced || s.isDragging ? 0 : Math.sin(state.clock.elapsedTime * 1.45) * 0.0024;
    const worldY = (0.5 - screenY / Math.max(1, vh)) * visH + breathe;
    const targetWorldH = (targetPxH / Math.max(1, vh)) * visH;
    const targetScale = Math.max(0.2, targetWorldH / MODEL_REAL_HEIGHT);

    if (fastJump) {
      group.position.x = worldX;
      group.position.y = worldY;
      group.rotation.y = rotY;
      group.rotation.x = rotX;
      group.rotation.z = rotZ;
      group.scale.setScalar(targetScale);
    } else {
      const dampPos = s.isDragging ? 18 : 17;
      const dampRot = s.isDragging ? 18 : 11;
      group.position.x = THREE.MathUtils.damp(group.position.x, worldX, dampPos, delta);
      group.position.y = THREE.MathUtils.damp(group.position.y, worldY, dampPos, delta);
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, rotY, dampRot, delta);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, rotX, dampRot, delta);
      group.rotation.z = THREE.MathUtils.damp(group.rotation.z, rotZ, dampRot, delta);
      const nextScale = THREE.MathUtils.damp(group.scale.x, targetScale, 14, delta);
      group.scale.setScalar(nextScale);
    }
  });

  return (
    <group ref={groupRef} rotation={[-0.04, Math.PI * 0.14, 0.04]}>
      <primitive object={normalizedScene} />
    </group>
  );
}

interface TravelerCanvasProps {
  stateRef: React.RefObject<HeroStageState>;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  revealRef: React.RefObject<{ factor: number }>;
  slotsRef: React.RefObject<Partial<Record<SlotName, CachedSlot>>>;
  heroMetricsRef: React.RefObject<HeroMetrics>;
  active: boolean;
  onReady: () => void;
}

export default function TravelerCanvas({
  stateRef,
  wrapperRef,
  revealRef,
  slotsRef,
  heroMetricsRef,
  active,
  onReady,
}: TravelerCanvasProps) {
  const dpr = useMemo(() => getRecommendedDpr(), []);

  return (
    <Canvas
      className="traveler-webgl-canvas"
      frameloop={active ? "always" : "never"}
      dpr={dpr}
      camera={{ position: [0, 0, 0.34], fov: 34, near: 0.01, far: 10 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.24,
      }}
      aria-hidden="true"
    >
      <StudioLights stateRef={stateRef} />
      <Suspense fallback={null}>
        <TravelerModel
          stateRef={stateRef}
          wrapperRef={wrapperRef}
          revealRef={revealRef}
          slotsRef={slotsRef}
          heroMetricsRef={heroMetricsRef}
          onReady={onReady}
        />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL_PATH);

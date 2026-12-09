"use client";
import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { getRecommendedDpr } from "@/lib/webgl";
import type { HeroStageState } from "./hero-stage-state";
import { StudioLights } from "./studio-lights";
import { IPhoneModel } from "./iphone-model";

interface IPhoneCanvasProps {
  stateRef: React.RefObject<HeroStageState>;
  active: boolean;
  onReady: () => void;
}

export default function IPhoneCanvas({ stateRef, active, onReady }: IPhoneCanvasProps) {
  const dpr = useMemo(() => getRecommendedDpr(), []);

  return (
    <Canvas
      className="hero-webgl-canvas"
      frameloop={active ? "always" : "never"}
      dpr={dpr}
      camera={{ position: [0, 0, 0.31], fov: 34, near: 0.01, far: 10 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      aria-label="Modelo 3D interativo do iPhone 15 Pro em Titânio Preto"
    >
      <StudioLights stateRef={stateRef} />
      <Suspense fallback={null}>
        <IPhoneModel stateRef={stateRef} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

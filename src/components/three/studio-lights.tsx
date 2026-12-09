"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { getEnvResolution } from "@/lib/webgl";
import type { HeroStageState } from "./hero-stage-state";

/**
 * Iluminação de estúdio branco calibrada para o iPhone 15 Pro Titânio Preto sobre fundo claro (#FFFFFF):
 * - Softbox superior amplo de alto contraste para destacar tela OLED e chanfros metálicos
 * - Rim lights limpos nas laterais para dar leitura escultórica ao titânio escovado
 * - Toque sutil do Azul Verificado (#0A83CD) apenas no reflexo lateral especular
 */
export function StudioLights({ stateRef }: { stateRef: React.RefObject<HeroStageState> }) {
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const envRes = useMemo(() => getEnvResolution(), []);

  useFrame((_, rawDelta) => {
    const rim = rimLightRef.current;
    if (!rim) return;
    const delta = Math.min(rawDelta, 0.05);
    const p = stateRef.current.progress;
    const targetX = THREE.MathUtils.lerp(-1.1, 1.1, p);
    rim.position.x = THREE.MathUtils.damp(rim.position.x, targetX, 4.5, delta);
  });

  return (
    <>
      <ambientLight intensity={0.44} color="#eef3fa" />

      <directionalLight position={[1.6, 2.5, 2.8]} intensity={2.1} color="#ffffff" />

      <directionalLight ref={rimLightRef} position={[-1.1, 0.8, 1.6]} intensity={1.15} color="#0A83CD" />

      <directionalLight position={[-1.9, 1.8, -1.6]} intensity={1.9} color="#ffffff" />

      <Environment resolution={envRes} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#ffffff"
          position={[0, 3.6, 2.2]}
          scale={[6.5, 2.6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.8}
          color="#ffffff"
          position={[3.4, 0.3, 1.3]}
          scale={[1.0, 6.8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.35}
          color="#0A83CD"
          position={[-3.6, -0.2, 1.0]}
          scale={[1.0, 5.2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#f4f8ff"
          position={[1.1, 1.7, -3.2]}
          scale={[2.6, 2.6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#dde5f0"
          position={[0, -3.4, 1.6]}
          scale={[5.5, 2.2, 1]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  );
}

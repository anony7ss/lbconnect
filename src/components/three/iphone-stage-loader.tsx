"use client";
import { Component, useCallback, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { supportsWebGL2 } from "@/lib/webgl";
import { use3DDrag } from "@/lib/use-3d-drag";
import { useMotionEnabled } from "@/components/motion/motion-preference";
import type { HeroStageState } from "./hero-stage-state";
import { useHome3D } from "./home-3d-context";

const IPhoneCanvas = dynamic(() => import("./iphone-canvas"), {
  ssr: false,
});

const emptySubscribe = () => () => {};
let cachedCapability: boolean | null = null;
function get3DCapability(): boolean {
  if (cachedCapability === null) {
    cachedCapability = supportsWebGL2();
  }
  return cachedCapability;
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface IPhoneStageLoaderProps {
  stateRef: React.RefObject<HeroStageState>;
  inView: boolean;
}

/**
 * Zona de palco e arraste 360° do Hero (Desktop + Mobile):
 * - Com Home3DTraveler ativo em todos os viewports, o canvas 3D unificado viaja
 *   do Hero -> Manifesto -> Experiência LB enquanto esta camada captura o arraste 360°
 *   por mouse ou toque (com trava inteligente de gesto horizontal vs. scroll vertical).
 */
export function IPhoneStageLoader({ stateRef, inView }: IPhoneStageLoaderProps) {
  const home3d = useHome3D();
  const motionOn = useMotionEnabled();
  const hardwareCanUse3D = useSyncExternalStore(emptySubscribe, get3DCapability, () => false);
  const useTraveler = Boolean(home3d?.isDesktopTraveler && motionOn && hardwareCanUse3D);
  const canUseLocal3D = !useTraveler && motionOn && hardwareCanUse3D;

  const shellRef = useRef<HTMLDivElement>(null);
  const [localReady, setLocalReady] = useState(false);

  const handleLocalReady = useCallback(() => {
    setLocalReady(true);
  }, []);

  const is3DActive = useTraveler ? Boolean(home3d?.travelerReady) : canUseLocal3D && localReady;

  const dragging = use3DDrag(shellRef, is3DActive, {
    yawSensitivity: 0.012,
    pitchSensitivity: 0.0065,
    onStart: () => {
      const s = stateRef.current;
      s.isDragging = true;
      s.dragVelY = 0;
      s.dragVelX = 0;
    },
    onDelta: (dx, dy, velY, velX, isTouchInput) => {
      const s = stateRef.current;
      const yawSens = isTouchInput ? 0.014 : 0.012;
      const pitchSens = isTouchInput ? 0.0036 : 0.0065;
      s.dragRotY += dx * yawSens;
      s.dragRotX = Math.max(-0.58, Math.min(0.58, s.dragRotX + dy * pitchSens));
      s.dragVelY = velY;
      s.dragVelX = velX;
    },
    onEnd: () => {
      stateRef.current.isDragging = false;
    },
  });

  const poster = (
    <div className={`hero-poster${is3DActive ? " is-hidden" : ""}`}>
      <Image
        src="/images/hero/iphone-15-pro-back-cutout.webp"
        alt="iPhone 15 Pro em Titânio Preto apresentado em estúdio LB CONNECT"
        width={900}
        height={1125}
        priority
        fetchPriority="high"
        sizes="(max-width: 960px) 82vw, 44vw"
      />
    </div>
  );

  return (
    <div
      ref={shellRef}
      className={`hero-3d-shell${is3DActive ? " is-interactive" : ""}${dragging ? " is-dragging" : ""}`}
      data-stage-slot="hero"
      data-interactive-3d={is3DActive ? "true" : undefined}
    >
      {poster}
      {canUseLocal3D && (
        <WebGLErrorBoundary fallback={null}>
          <div className={`hero-canvas-layer${localReady ? " is-ready" : ""}`}>
            <IPhoneCanvas stateRef={stateRef} active={inView} onReady={handleLocalReady} />
          </div>
        </WebGLErrorBoundary>
      )}
    </div>
  );
}

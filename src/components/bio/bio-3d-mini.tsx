"use client";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { supportsWebGL2 } from "@/lib/webgl";
import { use3DDrag } from "@/lib/use-3d-drag";
import { usePageActive } from "@/lib/use-page-active";
import { useMotionEnabled } from "@/components/motion/motion-preference";
import type { Bio3DState } from "./bio-3d-canvas";

const Bio3DCanvas = dynamic(() => import("./bio-3d-canvas"), { ssr: false });

const emptySubscribe = () => () => {};
let cachedCapability: boolean | null = null;
function get3DCapability(): boolean {
  if (cachedCapability === null) cachedCapability = supportsWebGL2();
  return cachedCapability;
}

class Bio3DErrorBoundary extends Component<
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

/**
 * Palco 3D compacto e ultraleve para a página /bio:
 * - Pôster transparente instantâneo em 0ms (nunca trava o primeiro clique nos links!)
 * - WebGL carrega sob code-splitting (next/dynamic ssr:false) com DPR limitado a 1.25x e env 64px
 * - Giratório 360° por toque ou mouse + pausa automática quando fora da viewport
 */
export function Bio3DMini() {
  const motionOn = useMotionEnabled();
  const pageActive = usePageActive();
  const hardwareCanUse3D = useSyncExternalStore(emptySubscribe, get3DCapability, () => false);
  const canUse3D = motionOn && hardwareCanUse3D;

  const stageRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [inView, setInView] = useState(true);
  const [ready3D, setReady3D] = useState(false);

  const stateRef = useRef<Bio3DState>({
    rotY: Math.PI * 0.14,
    rotX: -0.04,
    velY: 0,
    velX: 0,
    isDragging: false,
  });

  useEffect(() => {
    if (!canUse3D) return;
    let mounted = false;
    let rafId = 0;
    const trigger = () => {
      if (mounted) return;
      mounted = true;
      rafId = requestAnimationFrame(() => setMount3D(true));
    };

    const inTransition = document.documentElement.dataset.routeTransition === "1";
    const timer = window.setTimeout(trigger, inTransition ? 1600 : 120);
    if (inTransition) window.addEventListener("lb:route-in", trigger, { once: true });

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("lb:route-in", trigger);
    };
  }, [canUse3D]);

  useEffect(() => {
    if (!canUse3D || !stageRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { rootMargin: "80px 0px" },
    );
    obs.observe(stageRef.current);
    return () => obs.disconnect();
  }, [canUse3D]);

  const handleReady = useCallback(() => setReady3D(true), []);
  const showCanvas = canUse3D && ready3D;

  const dragging = use3DDrag(stageRef, showCanvas, {
    yawSensitivity: 0.014,
    pitchSensitivity: 0.006,
    onStart: () => {
      stateRef.current.isDragging = true;
      stateRef.current.velY = 0;
      stateRef.current.velX = 0;
    },
    onDelta: (dx, dy, velY, velX, isTouchInput) => {
      const s = stateRef.current;
      s.rotY += dx * (isTouchInput ? 0.016 : 0.014);
      s.rotX = Math.max(-0.52, Math.min(0.52, s.rotX + dy * (isTouchInput ? 0.0038 : 0.006)));
      s.velY = velY;
      s.velX = velX;
    },
    onEnd: () => {
      stateRef.current.isDragging = false;
    },
  });

  return (
    <div className="bio-3d-box">
      <div
        ref={stageRef}
        className={`bio-3d-stage${showCanvas ? " is-interactive" : ""}${dragging ? " is-dragging" : ""}`}
        data-interactive-3d={showCanvas ? "true" : undefined}
        role="img"
        aria-label="Modelo 3D interativo do iPhone 15 Pro — arraste para girar 360 graus"
      >
        <div className={`bio-3d-poster${showCanvas ? " is-hidden" : ""}`}>
          <Image
            src="/images/hero/iphone-15-pro-back-cutout.webp"
            alt="iPhone 15 Pro LB CONNECT"
            width={420}
            height={525}
            priority
            loading="eager"
            sizes="180px"
          />
        </div>

        {canUse3D && mount3D && (
          <Bio3DErrorBoundary fallback={null}>
            <div className={`bio-3d-canvas-wrap${showCanvas ? " is-ready" : ""}`}>
              <Bio3DCanvas active={inView && pageActive} stateRef={stateRef} onReady={handleReady} />
            </div>
          </Bio3DErrorBoundary>
        )}
      </div>

      {showCanvas && <span className="bio-3d-hint">360° · arraste para girar</span>}
    </div>
  );
}

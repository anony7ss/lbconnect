"use client";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { supportsWebGL2 } from "@/lib/webgl";
import { use3DDrag } from "@/lib/use-3d-drag";
import { usePageActive } from "@/lib/use-page-active";
import { useMotionEnabled } from "@/components/motion/motion-preference";
import type { ShowcaseDragRef, ShowcaseModelId } from "./showcase-3d-canvas";

const Showcase3DCanvas = dynamic(() => import("./showcase-3d-canvas"), { ssr: false });

const emptySubscribe = () => () => {};
let cachedCapability: boolean | null = null;
function get3DCapability(): boolean {
  if (cachedCapability === null) {
    cachedCapability = supportsWebGL2();
  }
  return cachedCapability;
}

class ShowcaseErrorBoundary extends Component<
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

interface Showcase3DStageProps {
  model: ShowcaseModelId;
  theme?: "light" | "dark";
  fallbackSrc: string;
  fallbackAlt: string;
  className?: string;
  showDuoToggle?: boolean;
  priority?: boolean;
}

/**
 * Palco 3D interativo 360° (mouse & toque) com carregamento sob viewport:
 * - Usa next/dynamic(ssr:false) e só monta/ativa o WebGL quando a seção se aproxima da tela
 * - Pausa automaticamente a GPU (frameloop="never") ao sair do viewport ou em segundo plano,
 *   sem desmontar shaders já compilados ao subir/descer a página
 * - Arraste 360° unificado via use3DDrag (60/120/144Hz + trava inteligente de toque no mobile)
 */
export function Showcase3DStage({
  model,
  theme = "light",
  fallbackSrc,
  fallbackAlt,
  className = "",
  showDuoToggle = false,
  priority = false,
}: Showcase3DStageProps) {
  const motionOn = useMotionEnabled();
  const pageActive = usePageActive();
  const hardwareCanUse3D = useSyncExternalStore(emptySubscribe, get3DCapability, () => false);
  const canRender3D = motionOn && hardwareCanUse3D;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<ShowcaseDragRef>({ rotY: 0, rotX: 0, velY: 0, velX: 0, isDragging: false });

  const [nearViewport, setNearViewport] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [duoPose, setDuoPose] = useState<0 | 2>(0);

  useEffect(() => {
    if (!canRender3D || !rootRef.current) return;
    const el = rootRef.current;
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    let mountTimer = 0;
    let routeListener: (() => void) | null = null;
    let scrollListener: (() => void) | null = null;
    let currentlyVisible = false;

    const clearPending = () => {
      window.clearTimeout(mountTimer);
      if (routeListener) {
        window.removeEventListener("lb:route-in", routeListener);
        routeListener = null;
      }
      if (scrollListener) {
        window.removeEventListener("scroll", scrollListener);
        scrollListener = null;
      }
    };

    const scheduleAfterScrollSettle = () => {
      window.clearTimeout(mountTimer);
      mountTimer = window.setTimeout(() => {
        if (!currentlyVisible) return;
        clearPending();
        requestAnimationFrame(() => setNearViewport(true));
      }, isTouchDevice ? 300 : 260);
    };

    // Só compila WebGL quando o scroll estabilizar no palco (zero engasgos ao descer muito rápido!)
    const activeObs = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        currentlyVisible = visible;
        setInView(visible);
        clearPending();

        if (visible) {
          if (document.documentElement.dataset.routeTransition === "1") {
            const mountNow = () => {
              clearPending();
              requestAnimationFrame(() => setNearViewport(true));
            };
            routeListener = mountNow;
            window.addEventListener("lb:route-in", mountNow, { once: true });
            mountTimer = window.setTimeout(mountNow, 1800);
          } else {
            scrollListener = scheduleAfterScrollSettle;
            window.addEventListener("scroll", scrollListener, { passive: true });
            scheduleAfterScrollSettle();
          }
        }
      },
      { rootMargin: isTouchDevice ? "40px 0px" : "80px 0px" },
    );

    activeObs.observe(el);
    return () => {
      currentlyVisible = false;
      clearPending();
      activeObs.disconnect();
    };
  }, [canRender3D]);

  const handleReady = useCallback(() => {
    setReady(true);
  }, []);

  const dragging = use3DDrag(stageRef, canRender3D && ready, {
    yawSensitivity: 0.012,
    pitchSensitivity: 0.0055,
    onStart: () => {
      dragRef.current.isDragging = true;
      dragRef.current.velY = 0;
      dragRef.current.velX = 0;
    },
    onDelta: (dx, dy, velY, velX, isTouchInput) => {
      const yawSens = isTouchInput ? 0.014 : 0.012;
      const pitchSens = isTouchInput ? 0.0034 : 0.0055;
      dragRef.current.rotY += dx * yawSens;
      dragRef.current.rotX = Math.max(-0.56, Math.min(0.56, dragRef.current.rotX + dy * pitchSens));
      dragRef.current.velY = velY;
      dragRef.current.velX = velX;
    },
    onEnd: () => {
      dragRef.current.isDragging = false;
    },
  });

  const activeFallbackSrc =
    model === "duo" && duoPose === 2 ? "/images/hero/iphone-duo-open-cutout.webp" : fallbackSrc;

  return (
    <div ref={rootRef} className={`showcase-3d-wrap ${className}`.trim()}>
      <div
        ref={stageRef}
        className={`showcase-3d-stage${ready && canRender3D ? " is-live" : ""}${dragging ? " is-dragging" : ""}`}
        data-cursor={ready && canRender3D ? "Arrastar" : undefined}
        data-interactive-3d={ready && canRender3D ? "true" : undefined}
        role="img"
        aria-label={fallbackAlt}
      >
        <div className={`showcase-3d-poster${ready && canRender3D ? " is-hidden" : ""}`}>
          <Image
            src={activeFallbackSrc}
            alt={fallbackAlt}
            width={900}
            height={1125}
            priority={priority}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            sizes="(max-width: 900px) 76vw, 42vw"
          />
        </div>

        {canRender3D && nearViewport && (
          <ShowcaseErrorBoundary fallback={null}>
            <div className={`showcase-3d-layer${ready ? " is-visible" : ""}`}>
              <Showcase3DCanvas
                model={model}
                duoPose={duoPose}
                theme={theme}
                active={inView && pageActive}
                dragRef={dragRef}
                onReady={handleReady}
              />
            </div>
          </ShowcaseErrorBoundary>
        )}
      </div>

      {showDuoToggle && model === "duo" && (
        <div className="showcase-3d-toggle" role="group" aria-label="Alternar modo do iPhone Duo 3D">
          <button
            type="button"
            className={`showcase-3d-pill${duoPose === 0 ? " is-active" : ""}`}
            aria-pressed={duoPose === 0}
            onClick={() => {
              setDuoPose(0);
              dragRef.current.rotY = 0;
              dragRef.current.rotX = 0;
            }}
          >
            Meia dobra
          </button>
          <button
            type="button"
            className={`showcase-3d-pill${duoPose === 2 ? " is-active" : ""}`}
            aria-pressed={duoPose === 2}
            onClick={() => {
              setDuoPose(2);
              dragRef.current.rotY = 0;
              dragRef.current.rotX = 0;
            }}
          >
            Tela aberta
          </button>
        </div>
      )}
    </div>
  );
}

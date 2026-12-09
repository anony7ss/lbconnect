"use client";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { supportsWebGL2 } from "@/lib/webgl";
import { use3DDrag } from "@/lib/use-3d-drag";
import { useMotionEnabled } from "@/components/motion/motion-preference";
import type { Detail3DState } from "./device-3d-canvas";

const Device3DCanvas = dynamic(() => import("./device-3d-canvas"), { ssr: false });

const emptySubscribe = () => () => {};
let cachedCapability: boolean | null = null;
function get3DCapability(): boolean {
  if (cachedCapability === null) {
    cachedCapability = supportsWebGL2();
  }
  return cachedCapability;
}

class ViewerErrorBoundary extends Component<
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

interface Device3DViewerProps {
  colorId: string;
  colorName: string;
  colorHex: string;
  deviceName: string;
  fallbackImage?: string;
}

type AnglePreset = "back" | "front" | "profile";

const PRESETS: Record<AnglePreset, { label: string; rotY: number; rotX: number }> = {
  back: { label: "Costas", rotY: Math.PI * 0.14, rotX: -0.04 },
  profile: { label: "Perfil", rotY: Math.PI * 0.42, rotX: 0.02 },
  front: { label: "Frente", rotY: Math.PI * 0.86, rotX: 0.05 },
};

/**
 * Visualizador 3D Interativo do Detalhe do Aparelho (/catalogo/[slug]):
 * - Gira 360° livremente por mouse ou toque (trava inteligente horizontal vs. scroll vertical)
 * - Muda a cor real do titânio e do vidro traseiro ao trocar o acabamento selecionado
 * - Física de inércia normalizada em rad/s (60Hz, 120Hz e 144Hz idênticos)
 */
export function Device3DViewer({
  colorId,
  colorName,
  colorHex,
  deviceName,
  fallbackImage,
}: Device3DViewerProps) {
  const motionOn = useMotionEnabled();
  const hardwareCanUse3D = useSyncExternalStore(emptySubscribe, get3DCapability, () => false);
  const canUse3D = motionOn && hardwareCanUse3D;

  const stageRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [inView, setInView] = useState(true);
  const [ready3D, setReady3D] = useState(false);
  const [activePreset, setActivePreset] = useState<AnglePreset>("back");

  // Aguarda a cortina de transição de página encerrar completamente antes de compilar shaders WebGL (entrada 100% lisa!)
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
    const timer = window.setTimeout(trigger, inTransition ? 1800 : 90);
    if (inTransition) {
      window.addEventListener("lb:route-in", trigger, { once: true });
    }
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("lb:route-in", trigger);
    };
  }, [canUse3D]);

  // Pausa GPU (frameloop="never") quando o usuário desce para os produtos relacionados
  useEffect(() => {
    if (!canUse3D || !stageRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { rootMargin: "140px 0px" },
    );
    obs.observe(stageRef.current);
    return () => obs.disconnect();
  }, [canUse3D]);

  const stateRef = useRef<Detail3DState>({
    rotY: Math.PI * 0.14,
    rotX: -0.04,
    velY: 0,
    velX: 0,
    targetRotY: null,
    targetRotX: null,
    isDragging: false,
  });

  // Ao trocar de cor, gira suavemente para exibir a traseira/acabamento caso o usuário esteja na frente
  const prevColor = useRef(colorId);
  useEffect(() => {
    if (prevColor.current !== colorId) {
      prevColor.current = colorId;
      const s = stateRef.current;
      const twoPi = Math.PI * 2;
      const turns = Math.round((s.rotY - Math.PI * 0.14) / twoPi);
      s.targetRotY = turns * twoPi + Math.PI * 0.14;
      s.targetRotX = -0.04;
      s.velY = 0;
      s.velX = 0;
    }
  }, [colorId]);

  const handleReady = useCallback(() => {
    setReady3D(true);
  }, []);

  const selectPreset = (preset: AnglePreset) => {
    setActivePreset(preset);
    const p = PRESETS[preset];
    const s = stateRef.current;
    const twoPi = Math.PI * 2;
    const turns = Math.round((s.rotY - p.rotY) / twoPi);
    s.targetRotY = turns * twoPi + p.rotY;
    s.targetRotX = p.rotX;
    s.velY = 0;
    s.velX = 0;
  };

  const showCanvas = canUse3D && ready3D;

  const dragging = use3DDrag(stageRef, showCanvas, {
    yawSensitivity: 0.0125,
    pitchSensitivity: 0.007,
    onStart: () => {
      const s = stateRef.current;
      s.isDragging = true;
      s.targetRotY = null;
      s.targetRotX = null;
      s.velY = 0;
      s.velX = 0;
    },
    onDelta: (dx, dy, velY, velX, isTouchInput) => {
      const s = stateRef.current;
      const yawSens = isTouchInput ? 0.0145 : 0.0125;
      const pitchSens = isTouchInput ? 0.004 : 0.007;
      s.rotY += dx * yawSens;
      s.rotX = Math.max(-0.62, Math.min(0.62, s.rotX + dy * pitchSens));
      s.velY = velY;
      s.velX = velX;
    },
    onEnd: () => {
      stateRef.current.isDragging = false;
    },
  });

  return (
    <div className="detail-3d-wrap">
      <div
        ref={stageRef}
        className={`detail-3d-stage${showCanvas ? " is-interactive" : ""}${dragging ? " is-dragging" : ""}`}
        data-interactive-3d={showCanvas ? "true" : undefined}
      >
        <div className={`detail-3d-poster${showCanvas ? " is-hidden" : ""}`}>
          {fallbackImage && (
            <Image
              src={fallbackImage}
              alt={`${deviceName} em ${colorName}`}
              width={1000}
              height={1250}
              priority
              loading="eager"
              decoding="sync"
              sizes="(max-width: 1023px) 92vw, 48vw"
            />
          )}
        </div>

        {canUse3D && mount3D && (
          <ViewerErrorBoundary fallback={null}>
            <div className={`detail-3d-canvas-wrap${showCanvas ? " is-ready" : ""}`}>
              <Device3DCanvas
                colorId={colorId}
                colorHex={colorHex}
                active={inView}
                stateRef={stateRef}
                onReady={handleReady}
              />
            </div>
          </ViewerErrorBoundary>
        )}
      </div>

      {showCanvas && (
        <div className="detail-3d-angles" role="group" aria-label="Ângulos rápidos do modelo 3D">
          {(["back", "profile", "front"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={activePreset === key}
              className={`detail-angle-btn${activePreset === key ? " is-on" : ""}`}
              onClick={() => selectPreset(key)}
            >
              {PRESETS[key].label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

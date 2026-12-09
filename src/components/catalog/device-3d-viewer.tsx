"use client";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { Device3DModel } from "@/types/catalog";
import { supportsWebGL2 } from "@/lib/webgl";
import { use3DDrag } from "@/lib/use-3d-drag";
import { usePageActive } from "@/lib/use-page-active";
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
  model3d: Device3DModel;
  colorId: string;
  colorName: string;
  colorHex: string;
  deviceName: string;
  fallbackImage?: string;
}

type AnglePreset = "back" | "front" | "profile";

const MODEL_PRESETS: Record<Device3DModel, Record<AnglePreset, { label: string; rotY: number; rotX: number }>> = {
  "iphone-11": {
    back: { label: "Costas", rotY: Math.PI * 0.14, rotX: -0.04 },
    profile: { label: "Perfil", rotY: Math.PI * 0.42, rotX: 0.02 },
    front: { label: "Frente", rotY: Math.PI * 1.14, rotX: 0.04 },
  },
  "iphone-12-pro": {
    back: { label: "Costas", rotY: Math.PI * 1.14, rotX: -0.04 },
    profile: { label: "Perfil", rotY: Math.PI * 0.62, rotX: 0.02 },
    front: { label: "Frente", rotY: Math.PI * 0.14, rotX: 0.04 },
  },
  "iphone-13-pro-max": {
    back: { label: "Costas", rotY: Math.PI * 0.14, rotX: -0.04 },
    profile: { label: "Perfil", rotY: Math.PI * 0.42, rotX: 0.02 },
    front: { label: "Frente", rotY: Math.PI * 1.14, rotX: 0.04 },
  },
  "iphone-14-pro": {
    back: { label: "Costas", rotY: Math.PI * 0.14, rotX: -0.04 },
    profile: { label: "Perfil", rotY: Math.PI * 0.42, rotX: 0.02 },
    front: { label: "Frente", rotY: Math.PI * 1.14, rotX: 0.04 },
  },
  "iphone-15-pro": {
    back: { label: "Costas", rotY: Math.PI * 0.14, rotX: -0.04 },
    profile: { label: "Perfil", rotY: Math.PI * 0.42, rotX: 0.02 },
    front: { label: "Frente", rotY: Math.PI * 0.86, rotX: 0.05 },
  },
  "iphone-16-pro-max": {
    back: { label: "Costas", rotY: Math.PI * 1.64, rotX: -0.04 },
    profile: { label: "Perfil", rotY: Math.PI * 1.14, rotX: 0.02 },
    front: { label: "Frente", rotY: Math.PI * 0.64, rotX: 0.04 },
  },
  "iphone-17-pro": {
    back: { label: "Costas", rotY: Math.PI * 0.14, rotX: -0.04 },
    profile: { label: "Perfil", rotY: Math.PI * 0.42, rotX: 0.02 },
    front: { label: "Frente", rotY: Math.PI * 1.14, rotX: 0.04 },
  },
  "iphone-18-pro-max": {
    back: { label: "Costas", rotY: Math.PI * 1.14, rotX: -0.03 },
    profile: { label: "Perfil", rotY: Math.PI * 0.62, rotX: 0.02 },
    front: { label: "Frente", rotY: Math.PI * 0.14, rotX: 0.04 },
  },
  "iphone-duo": {
    back: { label: "Dobrado", rotY: -0.36, rotX: 0.05 },
    profile: { label: "Perfil", rotY: Math.PI * 0.44, rotX: 0.02 },
    front: { label: "Tela", rotY: Math.PI * 0.88, rotX: 0.04 },
  },
};

/**
 * Visualizador 3D Interativo do Detalhe do Aparelho (/catalogo/[slug]):
 * - Suporta todos os 9 modelos 3D reais do catálogo (iPhone 11 até 18 Pro Max + iPhone Duo)
 * - Gira 360° por mouse ou toque + troca de cor fiel sob iluminação neutra
 * - No iPhone Duo, permite alternar entre "Meia dobra" e "Tela aberta"
 */
export function Device3DViewer({
  model3d,
  colorId,
  colorName,
  colorHex,
  deviceName,
  fallbackImage,
}: Device3DViewerProps) {
  const motionOn = useMotionEnabled();
  const pageActive = usePageActive();
  const hardwareCanUse3D = useSyncExternalStore(emptySubscribe, get3DCapability, () => false);
  const canUse3D = motionOn && hardwareCanUse3D;

  const presets = MODEL_PRESETS[model3d];
  const stageRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [inView, setInView] = useState(true);
  const [ready3D, setReady3D] = useState(false);
  const [activePreset, setActivePreset] = useState<AnglePreset>("back");
  const [duoPose, setDuoPose] = useState<0 | 2>(0);

  // Aguarda a cortina de transição de página encerrar completamente antes de compilar shaders WebGL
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
    rotY: presets.back.rotY,
    rotX: presets.back.rotX,
    velY: 0,
    velX: 0,
    targetRotY: null,
    targetRotX: null,
    isDragging: false,
  });

  // Ao trocar de cor, gira suavemente para exibir a traseira/acabamento
  const prevColor = useRef(colorId);
  useEffect(() => {
    if (prevColor.current !== colorId) {
      prevColor.current = colorId;
      const s = stateRef.current;
      const backPose = MODEL_PRESETS[model3d].back;
      const twoPi = Math.PI * 2;
      const turns = Math.round((s.rotY - backPose.rotY) / twoPi);
      s.targetRotY = turns * twoPi + backPose.rotY;
      s.targetRotX = backPose.rotX;
      s.velY = 0;
      s.velX = 0;
    }
  }, [colorId, model3d]);

  const handleReady = useCallback(() => {
    setReady3D(true);
  }, []);

  const selectPreset = (preset: AnglePreset) => {
    setActivePreset(preset);
    const p = presets[preset];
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

  const activeFallback =
    model3d === "iphone-duo" && duoPose === 2 ? "/images/hero/iphone-duo-open-cutout.webp" : fallbackImage;

  return (
    <div className="detail-3d-wrap">
      <div
        ref={stageRef}
        className={`detail-3d-stage${showCanvas ? " is-interactive" : ""}${dragging ? " is-dragging" : ""}`}
        data-interactive-3d={showCanvas ? "true" : undefined}
      >
        <div className={`detail-3d-poster${showCanvas ? " is-hidden" : ""}`}>
          {activeFallback && (
            <Image
              src={activeFallback}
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
                model3d={model3d}
                duoPose={duoPose}
                colorId={colorId}
                colorHex={colorHex}
                active={inView && pageActive}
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
              {presets[key].label}
            </button>
          ))}

          {model3d === "iphone-duo" && (
            <>
              <button
                type="button"
                aria-pressed={duoPose === 0}
                className={`detail-angle-btn${duoPose === 0 ? " is-on" : ""}`}
                onClick={() => setDuoPose(0)}
              >
                Meia dobra
              </button>
              <button
                type="button"
                aria-pressed={duoPose === 2}
                className={`detail-angle-btn${duoPose === 2 ? " is-on" : ""}`}
                onClick={() => setDuoPose(2)}
              >
                Tela aberta
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

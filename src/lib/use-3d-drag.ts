"use client";
import { useEffect, useRef, useState } from "react";

export interface DragCallbacks {
  /** Chamado no início do arraste (mouse ou toque travado na rotação) */
  onStart?: () => void;
  /** Delta incremental em pixels (dx, dy) + velocidade angular estimada em rad/s */
  onDelta: (dx: number, dy: number, velYRadPerSec: number, velXRadPerSec: number, isTouchInput: boolean) => void;
  /** Chamado ao soltar */
  onEnd?: () => void;
  /** Sensibilidade horizontal (rad por px) */
  yawSensitivity?: number;
  /** Sensibilidade vertical (rad por px) */
  pitchSensitivity?: number;
}

const MAX_ANGULAR_VEL = 14; // rad/s cap para inércia natural em 60/120/144Hz

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

/**
 * Hook unificado de arraste 360° (Desktop Mouse + Mobile Touch):
 * - Desktop: pointer events com setPointerCapture para arraste contínuo mesmo saindo do bloco
 * - Mobile: touch events com detecção de intenção nos primeiros 6px:
 *     * Movimento horizontal -> e.preventDefault() trava o giro 360° sem browser cancelar!
 *     * Movimento vertical -> libera 100% para o scroll nativo da página sem travar!
 * - Velocidade angular calculada em rad/s (independente de 60Hz, 120Hz ou 144Hz).
 */
export function use3DDrag(
  elementRef: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  callbacks: DragCallbacks,
) {
  const [dragging, setDragging] = useState(false);
  const cbRef = useRef(callbacks);
  useEffect(() => {
    cbRef.current = callbacks;
  }, [callbacks]);

  useEffect(() => {
    const el = elementRef.current;
    if (!el || !enabled) {
      return;
    }

    // --- MOUSE (Pointer Events) ---
    let activePointerId: number | null = null;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let lastMouseTime = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if ((e.target as HTMLElement | null)?.closest("button, a")) return;

      activePointerId = e.pointerId;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      lastMouseTime = performance.now();
      setDragging(true);
      cbRef.current.onStart?.();

      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      const now = performance.now();
      const dt = Math.max(0.004, Math.min(0.06, (now - lastMouseTime) / 1000));
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      lastMouseTime = now;

      const yawSens = cbRef.current.yawSensitivity ?? 0.0115;
      const pitchSens = cbRef.current.pitchSensitivity ?? 0.0065;
      const velY = clamp((dx * yawSens) / dt * 0.45, -MAX_ANGULAR_VEL, MAX_ANGULAR_VEL);
      const velX = clamp((dy * pitchSens) / dt * 0.35, -MAX_ANGULAR_VEL * 0.5, MAX_ANGULAR_VEL * 0.5);

      cbRef.current.onDelta(dx, dy, velY, velX, false);
    };

    const endMouse = (e: PointerEvent) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      activePointerId = null;
      setDragging(false);
      cbRef.current.onEnd?.();
      try {
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    // --- TOUCH (Gestos mobile sem cancelamento por scroll) ---
    let touchId: number | null = null;
    let startTouchX = 0;
    let startTouchY = 0;
    let lastTouchX = 0;
    let lastTouchY = 0;
    let lastTouchTime = 0;
    let touchIntent: "pending" | "rotate" | "scroll" = "pending";

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if ((e.target as HTMLElement | null)?.closest("button, a")) return;
      const t = e.touches[0];
      touchId = t.identifier;
      startTouchX = t.clientX;
      startTouchY = t.clientY;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
      lastTouchTime = performance.now();
      touchIntent = "pending";
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchId === null) return;
      const t = Array.from(e.touches).find((item) => item.identifier === touchId);
      if (!t) return;

      if (touchIntent === "scroll") return;

      const totalDx = t.clientX - startTouchX;
      const totalDy = t.clientY - startTouchY;

      if (touchIntent === "pending") {
        if (Math.hypot(totalDx, totalDy) < 6) return;
        if (Math.abs(totalDx) >= Math.abs(totalDy) * 0.8) {
          touchIntent = "rotate";
          setDragging(true);
          cbRef.current.onStart?.();
          lastTouchX = t.clientX;
          lastTouchY = t.clientY;
          lastTouchTime = performance.now();
        } else {
          touchIntent = "scroll";
          return;
        }
      }

      // Gesto confirmado de rotação 360°: impede o navegador de cancelar ou arrastar a página lateralmente
      if (e.cancelable) e.preventDefault();

      const now = performance.now();
      const dt = Math.max(0.004, Math.min(0.06, (now - lastTouchTime) / 1000));
      const dx = t.clientX - lastTouchX;
      const dy = t.clientY - lastTouchY;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
      lastTouchTime = now;

      const yawSens = (cbRef.current.yawSensitivity ?? 0.0115) * 1.15;
      const pitchSens = (cbRef.current.pitchSensitivity ?? 0.0065) * 0.55;
      const velY = clamp((dx * yawSens) / dt * 0.48, -MAX_ANGULAR_VEL, MAX_ANGULAR_VEL);
      const velX = clamp((dy * pitchSens) / dt * 0.3, -MAX_ANGULAR_VEL * 0.4, MAX_ANGULAR_VEL * 0.4);

      cbRef.current.onDelta(dx, dy, velY, velX, true);
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchId === null) return;
      const ended = Array.from(e.changedTouches).some((item) => item.identifier === touchId);
      if (!ended) return;
      const wasRotating = touchIntent === "rotate";
      touchId = null;
      touchIntent = "pending";
      if (wasRotating) {
        setDragging(false);
        cbRef.current.onEnd?.();
      }
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", endMouse);
    el.addEventListener("pointercancel", endMouse);
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", endMouse);
      el.removeEventListener("pointercancel", endMouse);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [elementRef, enabled]);

  return dragging;
}

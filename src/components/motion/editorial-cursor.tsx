"use client";
import { useEffect, useRef } from "react";
import { useMotionEnabled } from "./motion-preference";

const INTERACTIVE =
  'a, button, summary, label, select, [role="button"], [data-interactive-3d], [data-cursor], .pcard, .uplate, .catalog-card';

/**
 * Cursor tátil para PC (motor requestAnimationFrame independente de 60/120/144/240Hz):
 * - Reage fisicamente à velocidade do scroll (estica sutilmente no eixo vertical conforme você rola a rodinha)
 * - Top Layer via Popover API (sempre acima de <dialog>)
 * - Contraste garantido em fundos brancos e pretos + anel azul no hover
 */
export function EditorialCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const enabled = useMotionEnabled();

  useEffect(() => {
    if (!enabled) return;
    if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches) return;

    const el = cursorRef.current;
    const dot = dotRef.current;
    if (!el || !dot) return;

    const promote = () => {
      try {
        if (typeof el.showPopover !== "function") return;
        if (el.matches(":popover-open")) el.hidePopover();
        el.showPopover();
      } catch {
        // fallback normal em z-index: 9999
      }
    };

    promote();
    window.addEventListener("lb:dialog-open", promote);

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let smoothScrollV = 0;
    let visible = false;
    let isHover = false;
    let isDown = false;
    let rafId = 0;
    let lastTime = 0;
    let lastTarget: Element | null = null;

    // Amortecimento exponencial independente de Hz + resposta tátil à velocidade do scroll
    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      const posAlpha = 1 - Math.exp(-34 * dt);
      const velAlpha = 1 - Math.exp(-14 * dt);

      curX += (mouseX - curX) * posAlpha;
      curY += (mouseY - curY) * posAlpha;

      const targetV = window.__lbScroll?.velocity ?? 0;
      smoothScrollV += (targetV - smoothScrollV) * velAlpha;

      const intensity = Math.min(1, Math.abs(smoothScrollV) / 36);
      const kickY = Math.max(-7, Math.min(7, smoothScrollV * 0.14));

      el.style.transform = `translate3d(${curX}px, ${curY + kickY}px, 0)`;

      if (!isDown) {
        const stretchY = 1 + intensity * (isHover ? 0.14 : 0.38);
        const squashX = 1 - intensity * (isHover ? 0.08 : 0.18);
        dot.style.transform =
          intensity > 0.01 ? `scale3d(${squashX.toFixed(3)}, ${stretchY.toFixed(3)}, 1)` : "";
      }

      const movingPos = Math.abs(mouseX - curX) > 0.12 || Math.abs(mouseY - curY) > 0.12;
      const movingScroll = Math.abs(smoothScrollV) > 0.15 || Math.abs(targetV) > 0.15;

      if (movingPos || movingScroll) {
        rafId = requestAnimationFrame(tick);
      } else {
        el.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        if (!isDown) dot.style.transform = "";
        smoothScrollV = 0;
        rafId = 0;
        lastTime = 0;
      }
    };

    const wake = () => {
      if (visible && !rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        visible = true;
        curX = mouseX;
        curY = mouseY;
        el.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        document.documentElement.classList.add("has-custom-cursor");
        el.classList.add("is-visible");
      }

      const target = e.target instanceof Element ? e.target : null;
      if (target !== lastTarget) {
        lastTarget = target;
        const hit = Boolean(target?.closest(INTERACTIVE));
        const isText = Boolean(target?.closest("input, textarea, select"));
        const onDark =
          target?.closest<HTMLElement>("[data-nav]")?.dataset.nav === "light" ||
          Boolean(target?.closest(".site-menu, .inquiry-dialog"));

        isHover = hit;
        el.classList.toggle("is-hover", hit);
        el.classList.toggle("is-text", isText);
        el.classList.toggle("is-on-dark", onDark);
      }

      wake();
    };

    const onDown = () => {
      isDown = true;
      dot.style.transform = "";
      el.classList.add("is-down");
    };
    const onUp = () => {
      isDown = false;
      el.classList.remove("is-down");
      wake();
    };
    const onLeave = () => {
      visible = false;
      el.classList.remove("is-visible", "is-hover", "is-down", "is-text");
      document.documentElement.classList.remove("has-custom-cursor");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("wheel", wake, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("lb:dialog-open", promote);
      try {
        if (typeof el.hidePopover === "function" && el.matches(":popover-open")) el.hidePopover();
      } catch {
        // ignore
      }
      document.documentElement.classList.remove("has-custom-cursor");
      el.classList.remove("is-visible", "is-hover", "is-down", "is-text");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("wheel", wake);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  return (
    <div ref={cursorRef} popover="manual" className="lb-cursor" aria-hidden="true">
      <span ref={dotRef} className="lb-cursor-dot" />
    </div>
  );
}

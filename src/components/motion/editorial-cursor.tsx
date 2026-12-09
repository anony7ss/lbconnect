"use client";
import { useEffect, useRef } from "react";
import { useMotionEnabled } from "./motion-preference";

const INTERACTIVE =
  'a, button, summary, label, select, [role="button"], [data-interactive-3d], [data-cursor], .pcard, .uplate, .catalog-card';

/**
 * Cursor personalizado para PC (baseado no motor requestAnimationFrame do Brasa):
 * - Zero dependência de GSAP ou bloqueio por hardwareConcurrency
 * - Top Layer via Popover API (sempre acima de <dialog>)
 * - Contraste garantido em fundos brancos e pretos + anel azul no hover
 */
export function EditorialCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const enabled = useMotionEnabled();

  useEffect(() => {
    if (!enabled) return;
    if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches) return;

    const el = cursorRef.current;
    if (!el) return;

    const promote = () => {
      try {
        if (typeof el.showPopover !== "function") return;
        if (el.matches(":popover-open")) el.hidePopover();
        el.showPopover();
      } catch {
        // fallback normal em z-index: 9999 caso Popover não esteja disponível
      }
    };

    promote();

    const observer = new MutationObserver((list) => {
      for (const m of list) {
        if (m.target instanceof HTMLDialogElement && m.target.hasAttribute("open")) {
          promote();
          break;
        }
      }
    });
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let visible = false;
    let rafId = 0;
    let lastTime = 0;

    // Amortecimento exponencial independente da taxa de atualização (idêntico em 60Hz, 120Hz, 144Hz e 240Hz)
    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;
      const alpha = 1 - Math.exp(-34 * dt);

      curX += (mouseX - curX) * alpha;
      curY += (mouseY - curY) * alpha;
      el.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;

      if (Math.abs(mouseX - curX) > 0.12 || Math.abs(mouseY - curY) > 0.12) {
        rafId = requestAnimationFrame(tick);
      } else {
        el.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        rafId = 0;
        lastTime = 0;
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
      const hit = target?.closest(INTERACTIVE);
      const isText = Boolean(target?.closest("input, textarea, select"));
      const onDark =
        target?.closest<HTMLElement>("[data-nav]")?.dataset.nav === "light" ||
        Boolean(target?.closest(".site-menu, .inquiry-dialog"));

      el.classList.toggle("is-hover", Boolean(hit));
      el.classList.toggle("is-text", isText);
      el.classList.toggle("is-on-dark", onDark);

      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onDown = () => el.classList.add("is-down");
    const onUp = () => el.classList.remove("is-down");
    const onLeave = () => {
      visible = false;
      el.classList.remove("is-visible", "is-hover", "is-down", "is-text");
      document.documentElement.classList.remove("has-custom-cursor");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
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
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  return (
    <div ref={cursorRef} popover="manual" className="lb-cursor" aria-hidden="true">
      <span className="lb-cursor-dot" />
    </div>
  );
}

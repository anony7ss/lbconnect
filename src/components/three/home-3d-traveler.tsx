"use client";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { gsap, isLowPower } from "@/lib/gsap";
import { supportsWebGL2 } from "@/lib/webgl";
import { usePageActive } from "@/lib/use-page-active";
import { useMotionEnabled } from "@/components/motion/motion-preference";
import { useHome3D } from "./home-3d-context";

const TravelerCanvas = dynamic(() => import("./traveler-canvas"), { ssr: false });

type SlotName = "hero" | "manifesto" | "anatomy";

interface CachedSlot {
  name: SlotName;
  docX: number;
  docY: number;
  height: number;
  centerScrollY: number;
}

const emptySubscribe = () => () => {};
let cachedCapability: boolean | null = null;
function get3DCapability(): boolean {
  if (cachedCapability === null) {
    cachedCapability = !isLowPower() && supportsWebGL2();
  }
  return cachedCapability;
}

class TravelerErrorBoundary extends Component<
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
 * Orquestrador do iPhone 3D contínuo na Home (Desktop >= 1024px):
 * - Mede e armazena em cache as âncoras [data-stage-slot] sem nunca chamar getBoundingClientRect em scroll
 * - Respeita o delay de 2.0s na primeira entrada / F5 (sincronizado com o Preloader)
 * - Pausa automaticamente a GPU (frameloop="never") ao entrar no Footer
 */
export function Home3DTraveler() {
  const ctx = useHome3D();
  const motionOn = useMotionEnabled();
  const pageActive = usePageActive();
  const hardwareCanUse3D = useSyncExternalStore(emptySubscribe, get3DCapability, () => false);
  const enabled = Boolean(ctx?.isDesktopTraveler && motionOn && hardwareCanUse3D);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef({ factor: 0 });
  const slotsRef = useRef<Partial<Record<SlotName, CachedSlot>>>({});
  const heroMetricsRef = useRef({
    endScrollY: 360,
    stickyCenterX: 720,
    stickyCenterY: 450,
    stickyH: 480,
    heroDocY: 450,
    isSticky: true,
  });
  const pauseAtRef = useRef(Number.POSITIVE_INFINITY);
  const midGapRef = useRef<{ start: number; end: number } | null>(null);
  const activeRef = useRef(true);
  const [active, setActive] = useState(true);
  const [preloaderCleared, setPreloaderCleared] = useState(false);
  const revealTweenRef = useRef<gsap.core.Tween | null>(null);
  const posterTimerRef = useRef(0);

  // Só monta o WebGL2 após o Preloader desmontar completamente (`lb:preloader-done`) ->
  // 0ms de shader compilation travando o loading ou o dissolve no mobile (o poster WebP já está visível no Hero!)
  useEffect(() => {
    if (!enabled) {
      revealRef.current.factor = 0;
      return;
    }

    const isCleared = () =>
      Boolean(window.__lbPreloaderDone) ||
      window.__lbPreloaderPhase === "done" ||
      window.location.pathname === "/bio";

    if (isCleared()) {
      const frame = requestAnimationFrame(() => setPreloaderCleared(true));
      return () => cancelAnimationFrame(frame);
    }

    const release = () => setPreloaderCleared(true);

    window.addEventListener("lb:preloader-done", release, { once: true });
    const fallback = window.setTimeout(release, 4500);

    return () => {
      window.removeEventListener("lb:preloader-done", release);
      window.clearTimeout(fallback);
    };
  }, [enabled]);

  useEffect(() => {
    return () => {
      revealTweenRef.current?.kill();
      window.clearTimeout(posterTimerRef.current);
    };
  }, []);

  const measureSlots = useCallback(() => {
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const next: Partial<Record<SlotName, CachedSlot>> = {};

    const heroSec = document.querySelector<HTMLElement>("[data-hero]");
    const heroSticky = heroSec?.querySelector<HTMLElement>(".hero-sticky");
    const heroSlot = document.querySelector<HTMLElement>('[data-stage-slot="hero"]');
    if (heroSec && heroSlot) {
      const hRect = heroSec.getBoundingClientRect();
      const sRect = heroSlot.getBoundingClientRect();
      const isSticky = heroSticky ? getComputedStyle(heroSticky).position === "sticky" : false;
      const endScrollY = isSticky ? Math.max(80, hRect.height - vh) : Math.max(1, hRect.height * 0.25);

      // Calcula a posição real do slot no topo do Hero (sy === 0), independente do scroll atual
      const stickyOffsetTop = heroSticky ? sRect.top - heroSticky.getBoundingClientRect().top : sRect.top + sy;
      const stickyCenterY = isSticky ? stickyOffsetTop + sRect.height / 2 : sRect.top + sy + sRect.height / 2;

      heroMetricsRef.current = {
        endScrollY,
        stickyCenterX: sRect.left + sRect.width / 2,
        stickyCenterY,
        stickyH: sRect.height,
        heroDocY: sRect.top + sy + sRect.height / 2,
        isSticky,
      };
    }

    (["manifesto", "anatomy"] as const).forEach((name) => {
      const el = document.querySelector<HTMLElement>(`[data-stage-slot="${name}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const docY = r.top + sy + r.height / 2;
      next[name] = {
        name,
        docX: r.left + r.width / 2,
        docY,
        height: r.height,
        centerScrollY: Math.max(0, docY - vh * 0.5),
      };
    });

    const anatomyEnd = next.anatomy ? next.anatomy.docY + vh * 0.34 : Number.POSITIVE_INFINITY;
    const foot = document.querySelector("footer");
    const footTop = foot ? foot.getBoundingClientRect().top + sy : Number.POSITIVE_INFINITY;
    pauseAtRef.current = Math.min(anatomyEnd, footTop);

    // Pausa o loop WebGL também na janela totalmente invisível sobre #destaques (entre Manifesto e Experiência)
    if (next.manifesto && next.anatomy) {
      const gapStart = next.manifesto.centerScrollY + vh * 0.62;
      const gapEnd = next.anatomy.docY - vh * 1.38;
      midGapRef.current = gapEnd > gapStart + 80 ? { start: gapStart, end: gapEnd } : null;
    } else {
      midGapRef.current = null;
    }
    slotsRef.current = next;
  }, []);

  useEffect(() => {
    if (!enabled) return;
    measureSlots();
    let lastW = window.innerWidth;
    let scrollRaf = 0;
    const t1 = window.setTimeout(measureSlots, 280);
    const t2 = window.setTimeout(measureSlots, 950);
    document.fonts.ready.then(measureSlots);

    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      measureSlots();
    };

    const syncActive = () => {
      scrollRaf = 0;
      const sy = window.scrollY;
      const gap = midGapRef.current;
      const inInvisibleGap = Boolean(gap && sy >= gap.start && sy <= gap.end);
      const nextActive = sy < pauseAtRef.current && !inInvisibleGap;
      if (!nextActive && wrapperRef.current) {
        wrapperRef.current.style.opacity = "0";
        wrapperRef.current.style.visibility = "hidden";
      }
      if (nextActive !== activeRef.current) {
        activeRef.current = nextActive;
        setActive(nextActive);
      }
    };

    const onScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncActive);
    };

    syncActive();

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("lb:refresh", measureSlots);
    window.addEventListener("lb:route-in", measureSlots);
    window.addEventListener("lb:preloader-reveal", measureSlots);
    window.addEventListener("lb:preloader-done", measureSlots);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("lb:refresh", measureSlots);
      window.removeEventListener("lb:route-in", measureSlots);
      window.removeEventListener("lb:preloader-reveal", measureSlots);
      window.removeEventListener("lb:preloader-done", measureSlots);
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled, measureSlots]);

  const handleReady = useCallback(() => {
    measureSlots();
    revealTweenRef.current?.kill();
    window.clearTimeout(posterTimerRef.current);

    revealTweenRef.current = gsap.to(revealRef.current, {
      factor: 1,
      duration: 0.24,
      ease: "power2.out",
      onComplete: () => {
        // Só oculta o poster estático após o dampOpacity do canvas atingir 1.0 sólido (zero transparência)
        posterTimerRef.current = window.setTimeout(() => {
          ctx?.setTravelerReady(true);
        }, 180);
      },
    });
  }, [ctx, measureSlots]);

  if (!enabled || !ctx || !preloaderCleared) return null;

  return (
    <div ref={wrapperRef} className="traveler-layer" aria-hidden="true">
      <TravelerErrorBoundary fallback={null}>
        <TravelerCanvas
          stateRef={ctx.stateRef}
          wrapperRef={wrapperRef}
          revealRef={revealRef}
          slotsRef={slotsRef}
          heroMetricsRef={heroMetricsRef}
          active={active && pageActive}
          onReady={handleReady}
        />
      </TravelerErrorBoundary>
    </div>
  );
}

"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

let registered = false;
if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase);
  CustomEase.create("lbEase", "0.22,1,0.36,1");
  CustomEase.create("lbCurtain", "0.76,0,0.24,1");
  gsap.config({ force3D: true, nullTargetWarn: false });
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
  });
  // lagSmoothing(0) mantém Lenis + ScrollTrigger + 3D em sincronia nativa 60/120/144Hz sem saltos de quadro
  gsap.ticker.lagSmoothing(0);
  registered = true;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

export const motion = {
  micro: 0.28,
  ui: 0.42,
  route: 0.46,
  reveal: 0.85,
  curtain: 1.05,
  staggerLine: 0.065,
  staggerChar: 0.022,
  staggerItem: 0.055,
} as const;

type LenisLike = {
  scrollTo: (
    target: number | string | HTMLElement,
    options?: { immediate?: boolean; offset?: number; duration?: number },
  ) => void;
  stop: () => void;
  start: () => void;
};

let lenisRef: LenisLike | null = null;
let scrollLockCount = 0;

export const setLenis = (instance: LenisLike | null) => {
  lenisRef = instance;
  if (instance && scrollLockCount > 0) {
    instance.stop();
  }
};

export const getLenis = () => lenisRef;

export const isScrollLocked = () => scrollLockCount > 0;

export function scrollToTop() {
  lenisRef?.scrollTo(0, { immediate: true });
  window.scrollTo(0, 0);
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef) {
    lenisRef.scrollTo(el, { offset: -20 });
  } else {
    el.scrollIntoView({ behavior: motionEnabled() ? "smooth" : "auto", block: "start" });
  }
}

export const isTouch = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/** Nunca desativa 3D/animações automaticamente (iOS Safari reporta 4 cores por privacidade). */
export function isLowPower(): boolean {
  return false;
}

/** Estado resolvido (SO + override manual) aplicado antes da pintura pelo motionBootScript. */
export function motionEnabled(): boolean {
  return typeof document === "undefined" || document.documentElement.dataset.motion !== "reduce";
}

/**
 * Trava/destrava scroll ref-counted sem pulo horizontal de layout (compensa a largura exata
 * da barra de rolagem ANTES de ocultá-la em body, navbar e camadas position:fixed).
 */
export const lockScroll = (on: boolean) => {
  if (typeof window === "undefined") return;
  const root = document.documentElement;
  const prev = scrollLockCount;
  scrollLockCount = Math.max(0, scrollLockCount + (on ? 1 : -1));

  if (prev === 0 && scrollLockCount > 0) {
    const scrollbarW = Math.max(0, window.innerWidth - root.clientWidth);
    root.style.setProperty("--scrollbar-comp", `${scrollbarW}px`);
    root.dataset.scrollLock = "1";
    lenisRef?.stop();
  } else if (prev > 0 && scrollLockCount === 0) {
    lenisRef?.start();
    delete root.dataset.scrollLock;
    root.style.setProperty("--scrollbar-comp", "0px");
  }
};

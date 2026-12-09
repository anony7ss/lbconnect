"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const DEFAULT_COLOR = "#FFFFFF";
const LIGHT_THEMES = new Set(["#FFFFFF", "#EAECEF", "#F5F5F7"]);

type CachedSection = { top: number; bottom: number; color: string };

function isLightBg(color: string): boolean {
  return LIGHT_THEMES.has(color.toUpperCase());
}

/**
 * Busca a cor exata da seção no ponto `docY`, sem lacunas entre seções/ondas:
 * - Se `docY` estiver dentro de uma seção, retorna sua cor.
 * - Se passar do fim (overscroll elástico no rodapé do iOS), segura a última cor (#0A0A0A).
 * - Se cair em um subpixel de borda, retorna a última seção iniciada acima de `docY`.
 */
function colorAtDocY(sections: CachedSection[], docY: number, fallback: string): string {
  if (sections.length === 0) return fallback;
  if (docY <= sections[0].top) return sections[0].color;
  const last = sections[sections.length - 1];
  if (docY >= last.top) return last.color;

  for (let i = sections.length - 1; i >= 0; i--) {
    const s = sections[i];
    if (s.top <= docY && s.bottom > docY) return s.color;
  }
  for (let i = sections.length - 1; i >= 0; i--) {
    if (sections[i].top <= docY) return sections[i].color;
  }
  return fallback;
}

/**
 * Solução unificada Brasa + Sushi Kaisō para iOS 26 Safari Liquid Glass, Dynamic Island e Footer:
 * - Mantém faixas fixas de >= 11px (safe-area-edge-top / bottom) exigidas pelo sampling do Liquid Glass
 * - Atualiza <meta name="theme-color">, html/body background (overscroll) e scrollbar sem layout thrashing
 * - Escuta visualViewport scroll/resize para acompanhar o bounce elástico e a barra retrátil do Safari
 * - Sincroniza imediatamente com menu fullscreen preto (#0A0A0A)
 */
export function ThemeColor() {
  const pathname = usePathname();
  const topEdgeRef = useRef<HTMLDivElement>(null);
  const bottomEdgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    let resizeRaf = 0;
    let lastTop = "";
    let lastBottom = "";
    let lastBg = "";
    let lastDocH = 0;
    let menuOpen = false;
    let cached: CachedSection[] = [];
    let maxScroll = 0;
    let vh = window.innerHeight;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

    const refreshCache = () => {
      const sy = window.scrollY;
      const nodes = document.querySelectorAll<HTMLElement>("[data-theme-color]");
      const next: CachedSection[] = [];
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        const rect = el.getBoundingClientRect();
        if (rect.height <= 0) continue;
        next.push({
          top: rect.top + sy,
          bottom: rect.bottom + sy,
          color: el.dataset.themeColor || DEFAULT_COLOR,
        });
      }
      next.sort((a, b) => a.top - b.top);
      cached = next;
      const vv = window.visualViewport;
      vh = vv ? vv.height : window.innerHeight;
      lastDocH = document.documentElement.scrollHeight;
      maxScroll = Math.max(0, lastDocH - vh);
    };

    const applyColors = (topColor: string, bottomColor: string, pageBg: string) => {
      if (topColor !== lastTop) {
        lastTop = topColor;
        if (!meta) {
          meta = document.createElement("meta");
          meta.name = "theme-color";
          document.head.appendChild(meta);
        }
        meta.setAttribute("content", topColor);
        if (topEdgeRef.current) topEdgeRef.current.style.backgroundColor = topColor;
      }

      if (bottomColor !== lastBottom) {
        lastBottom = bottomColor;
        if (bottomEdgeRef.current) bottomEdgeRef.current.style.backgroundColor = bottomColor;
      }

      if (pageBg !== lastBg) {
        lastBg = pageBg;
        document.documentElement.style.backgroundColor = pageBg;
        document.body.style.backgroundColor = pageBg;
        const light = isLightBg(pageBg);
        document.documentElement.style.setProperty("--sb-track", pageBg);
        document.documentElement.style.setProperty(
          "--sb-thumb",
          light ? "rgba(10, 10, 10, 0.28)" : "rgba(255, 255, 255, 0.34)",
        );
      }
    };

    const update = () => {
      rafId = 0;
      if (menuOpen) {
        applyColors("#0A0A0A", "#0A0A0A", "#0A0A0A");
        return;
      }

      if (cached.length === 0) refreshCache();
      if (cached.length === 0) return;

      const firstColor = cached[0].color;
      const lastColor = cached[cached.length - 1].color;
      const vv = window.visualViewport;
      const viewportHeight = vv ? vv.height : vh;
      const offsetTop = vv ? vv.offsetTop : 0;
      const scrollY = window.scrollY;

      const topColor = scrollY <= 2 ? firstColor : colorAtDocY(cached, scrollY + offsetTop + 6, firstColor);
      const bottomColor =
        scrollY >= maxScroll - 4
          ? lastColor
          : colorAtDocY(cached, scrollY + offsetTop + viewportHeight - 6, lastColor);

      // Na metade inferior (e no rodapé preto #0A0A0A), mantém html/body na cor da base
      // para o overscroll e o Liquid Glass inferior jamais exibirem faixa branca
      const pageBg = scrollY > maxScroll * 0.45 ? bottomColor : topColor;
      applyColors(topColor, bottomColor, pageBg);
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    const onResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        refreshCache();
        update();
      });
    };

    const onBodyResize = () => {
      if (Math.abs(document.documentElement.scrollHeight - lastDocH) < 2) return;
      onResize();
    };

    const onMenuToggle = (e: Event) => {
      menuOpen = Boolean((e as CustomEvent<boolean>).detail);
      scheduleUpdate();
    };

    refreshCache();
    update();
    const t1 = window.setTimeout(onResize, 180);
    const t2 = window.setTimeout(onResize, 620);
    const t3 = window.setTimeout(onResize, 2150);

    const ro = new ResizeObserver(onBodyResize);
    ro.observe(document.body);

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("lb:route-in", onResize);
    window.addEventListener("lb:refresh", onResize);
    window.addEventListener("lb:preloader-done", onResize);
    window.addEventListener("lb:menu-toggle", onMenuToggle);
    window.visualViewport?.addEventListener("resize", onResize, { passive: true });
    window.visualViewport?.addEventListener("scroll", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      ro.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("lb:route-in", onResize);
      window.removeEventListener("lb:refresh", onResize);
      window.removeEventListener("lb:preloader-done", onResize);
      window.removeEventListener("lb:menu-toggle", onMenuToggle);
      window.visualViewport?.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("scroll", scheduleUpdate);
    };
  }, [pathname]);

  return (
    <>
      <div ref={topEdgeRef} className="safe-area-edge safe-area-edge-top" aria-hidden="true" />
      <div ref={bottomEdgeRef} className="safe-area-edge safe-area-edge-bottom" aria-hidden="true" />
    </>
  );
}

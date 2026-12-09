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
 * - Responde a `lb:overlay-theme` (transição de página preta, Preloader preto e menu fullscreen preto)
 *   para a Dynamic Island acompanhar a tela preta sem jamais piscar branco!
 * - Zero getBoundingClientRect() durante scroll ou animação da barra retrátil do Safari
 */
export function ThemeColor() {
  const pathname = usePathname();
  const topEdgeRef = useRef<HTMLDivElement>(null);
  const bottomEdgeRef = useRef<HTMLDivElement>(null);
  const overlayThemeRef = useRef<string | null>(null);
  const menuOpenRef = useRef(false);

  useEffect(() => {
    let rafId = 0;
    let resizeRaf = 0;
    let lastTop = "";
    let lastBottom = "";
    let lastBg = "";
    let lastDocH = 0;
    let lastWinW = window.innerWidth;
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
        const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
        if (metas.length === 0) {
          meta = document.createElement("meta");
          meta.name = "theme-color";
          meta.setAttribute("content", topColor);
          document.head.appendChild(meta);
        } else {
          metas.forEach((m) => m.setAttribute("content", topColor));
          meta = metas[0];
        }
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
      const ds = document.documentElement.dataset;
      const forceBlack =
        ds.routeTransition === "1" ||
        ds.overlayBlack === "1" ||
        ds.menuOpen === "1" ||
        menuOpenRef.current;
      const activeOverlay = forceBlack ? "#0A0A0A" : overlayThemeRef.current;
      if (activeOverlay) {
        applyColors(activeOverlay, activeOverlay, activeOverlay);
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

      const pageBg = scrollY > maxScroll * 0.45 ? bottomColor : topColor;
      applyColors(topColor, bottomColor, pageBg);
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    const fullRefresh = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        refreshCache();
        update();
      });
    };

    // Só refaz medição DOM quando a largura muda (ignora retração da barra do Safari no scroll mobile)
    const onWindowResize = () => {
      if (window.innerWidth === lastWinW) {
        const vv = window.visualViewport;
        vh = vv ? vv.height : window.innerHeight;
        maxScroll = Math.max(0, lastDocH - vh);
        scheduleUpdate();
        return;
      }
      lastWinW = window.innerWidth;
      fullRefresh();
    };

    const onViewportResize = () => {
      const vv = window.visualViewport;
      vh = vv ? vv.height : window.innerHeight;
      maxScroll = Math.max(0, lastDocH - vh);
      scheduleUpdate();
    };

    const onBodyResize = () => {
      if (Math.abs(document.documentElement.scrollHeight - lastDocH) < 4) return;
      fullRefresh();
    };

    const onMenuToggle = (e: Event) => {
      menuOpenRef.current = Boolean((e as CustomEvent<boolean>).detail);
      if (!menuOpenRef.current) refreshCache();
      update();
    };

    const onOverlayTheme = (e: Event) => {
      overlayThemeRef.current = (e as CustomEvent<string | null>).detail ?? null;
      if (!overlayThemeRef.current) refreshCache();
      update();
    };

    refreshCache();
    update();
    const t1 = window.setTimeout(fullRefresh, 220);
    const t2 = window.setTimeout(fullRefresh, 750);

    const ro = new ResizeObserver(onBodyResize);
    ro.observe(document.body);

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", onWindowResize, { passive: true });
    window.addEventListener("lb:route-in", fullRefresh);
    window.addEventListener("lb:refresh", fullRefresh);
    window.addEventListener("lb:preloader-done", fullRefresh);
    window.addEventListener("lb:menu-toggle", onMenuToggle);
    window.addEventListener("lb:overlay-theme", onOverlayTheme);
    window.visualViewport?.addEventListener("resize", onViewportResize, { passive: true });
    window.visualViewport?.addEventListener("scroll", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", onWindowResize);
      window.removeEventListener("lb:route-in", fullRefresh);
      window.removeEventListener("lb:refresh", fullRefresh);
      window.removeEventListener("lb:preloader-done", fullRefresh);
      window.removeEventListener("lb:menu-toggle", onMenuToggle);
      window.removeEventListener("lb:overlay-theme", onOverlayTheme);
      window.visualViewport?.removeEventListener("resize", onViewportResize);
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

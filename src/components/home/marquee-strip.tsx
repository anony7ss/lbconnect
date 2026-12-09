"use client";
import { useEffect, useRef } from "react";
import { isChristmasMode } from "@/config/brand";
import { useMotionEnabled } from "@/components/motion/motion-preference";

const ITEMS = [
  "IPHONES NOVOS",
  "SEMINOVOS SELECIONADOS",
  "PRODUTOS APPLE",
  "ASSISTÊNCIA TÉCNICA",
  "DESDE 2019",
  "PORTO ALEGRE",
] as const;

/**
 * Faixa contínua tátil estilo Sushi Marquee + Brasa FlavorStrip:
 * - Reage fisicamente à velocidade do scroll (acelera na direção da rolagem e desacelera suavemente)
 * - Pausa automaticamente quando fora da tela via IntersectionObserver (0ms CPU ociosa)
 */
export function MarqueeStrip() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const enabled = useMotionEnabled();

  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    let visible = false;
    let rafId = 0;
    let lastTime = 0;
    let offset = 0;
    let smoothBoost = 0;
    let halfWidth = track.scrollWidth / 2 || 1200;

    const measure = () => {
      halfWidth = Math.max(200, track.scrollWidth / 2);
    };

    const tick = (now: number) => {
      if (!visible) {
        rafId = 0;
        lastTime = 0;
        return;
      }
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      const scrollVel = window.__lbScroll?.velocity ?? 0;
      const targetBoost = Math.max(-420, Math.min(420, scrollVel * 14));
      smoothBoost += (targetBoost - smoothBoost) * (1 - Math.exp(-8 * dt));

      // Velocidade base calma (48 px/s) + impulso real do scroll
      offset -= (48 + smoothBoost) * dt;
      if (offset <= -halfWidth) offset += halfWidth;
      if (offset > 0) offset -= halfWidth;

      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) {
          measure();
          if (!rafId) {
            lastTime = 0;
            rafId = requestAnimationFrame(tick);
          }
        }
      },
      { rootMargin: "120px 0px" },
    );

    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      measure();
    };

    obs.observe(root);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      visible = false;
      if (rafId) cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [enabled]);

  return (
    <div
      ref={rootRef}
      className="marquee"
      data-nav="light"
      data-theme-color="#0A0A0A"
      aria-label="iPhones novos, seminovos, produtos Apple e assistência técnica em Porto Alegre desde 2019"
    >
      <div ref={trackRef} className="marquee-track is-js-driven">
        {[0, 1].map((copy) => (
          <div key={copy} className="marquee-group" aria-hidden={copy > 0}>
            {ITEMS.map((label, idx) => (
              <span key={`${copy}-${label}`} className="marquee-item">
                {label}
                <i
                  className={`marquee-dot${isChristmasMode ? ` marquee-dot-xmas-${idx % 3}` : ""}`}
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

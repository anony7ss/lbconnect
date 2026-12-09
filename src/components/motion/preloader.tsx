"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { brand } from "@/config/brand";
import { gsap, lockScroll, motionEnabled } from "@/lib/gsap";

declare global {
  interface Window {
    __lbPreloaderDone?: boolean;
  }
}

/**
 * Preloader Ultra-Clean (iPhone em tamanho real + giro 3D Frente -> Costas + barra limpa embaixo):
 * 1. (0.00s -> 0.55s) iPhone em tamanho real surge de FRENTE, sem nada em volta, com barra limpa na base.
 * 2. (0.55s -> 1.28s) Durante o carregamento (35% -> 100%), o iPhone gira suavemente em 3D (rotateY 0 -> 180deg)
 *    revelando as COSTAS com o módulo triplo de câmeras.
 * 3. (1.30s -> 1.95s) Barra inferior recolhe, portas pretas abrem revelando a Home branca e o iPhone —
 *    já de costas e no mesmo tamanho real — pousa no encaixe exato do palco 3D sem nenhum pulo!
 */
export function Preloader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const topDoorRef = useRef<HTMLDivElement>(null);
  const botDoorRef = useRef<HTMLDivElement>(null);
  const phoneWrapRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const footerBarRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!motionEnabled() || window.__lbPreloaderDone) {
      window.__lbPreloaderDone = true;
      const frame = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(frame);
    }

    const root = rootRef.current;
    if (!root) return;

    lockScroll(true);
    const counter = { value: 0 };
    const isHome = window.location.pathname === "/";

    const tl = gsap.timeline({
      onComplete: () => {
        window.__lbPreloaderDone = true;
        lockScroll(false);
        window.dispatchEvent(new Event("lb:preloader-done"));
        setDone(true);
      },
    });

    // 1. iPhone entra limpo de frente no tamanho real do Hero (zero anel/ruído em volta)
    tl.fromTo(
      phoneWrapRef.current,
      { autoAlpha: 0, y: 24, scale: 0.94 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.52, ease: "lbEase" },
      0,
    )
      // Barra de carregamento inferior corre de 00% -> 100%
      .to(
        counter,
        {
          value: 100,
          duration: 1.25,
          ease: "power2.inOut",
          onUpdate: () => {
            if (pctRef.current) {
              pctRef.current.textContent = `${String(Math.round(counter.value)).padStart(2, "0")}%`;
            }
          },
        },
        0,
      )
      .to(barRef.current, { scaleX: 1, duration: 1.25, ease: "power2.inOut" }, 0)
      // 2. Giro 3D contínuo no eixo Y: Frente (OLED) -> Costas (Câmera Tripla)
      .to(
        flipRef.current,
        {
          rotateY: 180,
          duration: 0.84,
          ease: "power3.inOut",
        },
        0.46,
      )
      // 3. Barra inferior sai suavemente aos 100%
      .to(footerBarRef.current, { autoAlpha: 0, y: 18, duration: 0.28, ease: "power2.in" }, 1.22)
      // Portas pretas se abrem revelando a Home branca por trás do iPhone já de costas
      .to(topDoorRef.current, { yPercent: -102, duration: 0.68, ease: "lbCurtain" }, 1.3)
      .to(botDoorRef.current, { yPercent: 102, duration: 0.68, ease: "lbCurtain" }, 1.3);

    if (isHome) {
      // Micro-alinhamento exato (sem pulo!) até a coordenada exata do palco 3D na Home
      tl.add(() => {
        const phoneEl = phoneWrapRef.current;
        const heroSlot = document.querySelector<HTMLElement>('[data-stage-slot="hero"]');
        if (rootRef.current) rootRef.current.style.pointerEvents = "none";
        if (!phoneEl || !heroSlot) return;

        const pRect = phoneEl.getBoundingClientRect();
        const hRect = heroSlot.getBoundingClientRect();
        const dx = hRect.left + hRect.width / 2 - (pRect.left + pRect.width / 2);
        const dy = hRect.top + hRect.height / 2 - (pRect.top + pRect.height / 2);
        const baseH = phoneEl.offsetHeight || pRect.height || 1;
        const targetScale = (hRect.height * 0.92) / baseH;

        gsap.to(phoneEl, {
          x: dx,
          y: dy,
          scale: targetScale,
          duration: 0.62,
          ease: "lbEase",
        });
      }, 1.3);

      // Crossfade invisível exatamente quando o iPhone 3D real (já de costas!) assume aos ~2.0s
      tl.to(phoneWrapRef.current, { autoAlpha: 0, duration: 0.34, ease: "power2.out" }, 1.94);
    } else {
      tl.to(phoneWrapRef.current, { y: -36, autoAlpha: 0, duration: 0.36, ease: "power2.in" }, 1.26);
    }

    const safety = window.setTimeout(() => {
      if (!window.__lbPreloaderDone) {
        tl.kill();
        window.__lbPreloaderDone = true;
        lockScroll(false);
        window.dispatchEvent(new Event("lb:preloader-done"));
        setDone(true);
      }
    }, 3200);

    return () => {
      window.clearTimeout(safety);
      tl.kill();
      lockScroll(false);
    };
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true">
      <div ref={topDoorRef} className="preloader-door preloader-door-top" />
      <div ref={botDoorRef} className="preloader-door preloader-door-bot" />

      <div ref={phoneWrapRef} className="preloader-phone-stage">
        <div ref={flipRef} className="preloader-flip">
          <div className="preloader-face preloader-face-front">
            <Image
              src="/images/hero/iphone-15-pro-poster.webp"
              alt=""
              width={900}
              height={1125}
              priority
            />
          </div>
          <div className="preloader-face preloader-face-back">
            <Image
              src="/images/hero/iphone-15-pro-back-cutout.webp"
              alt=""
              width={900}
              height={1125}
              priority
            />
          </div>
        </div>
      </div>

      <div ref={footerBarRef} className="preloader-bottom">
        <div className="preloader-bottom-meta">
          <span className="preloader-bottom-brand">{brand.name}</span>
          <span ref={pctRef} className="preloader-bottom-pct">
            00%
          </span>
        </div>
        <span className="preloader-bar">
          <span ref={barRef} className="preloader-bar-fill" />
        </span>
      </div>
    </div>
  );
}

"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { brand } from "@/config/brand";
import { lockScroll, motionEnabled } from "@/lib/gsap";

declare global {
  interface Window {
    __lbPreloaderDone?: boolean;
    __lbPreloaderPhase?: "loading" | "revealing" | "done";
  }
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Durações da coreografia (em segundos de tempo ativo visível)
const ENTRANCE_DUR = 0.36;
const BAR_DUR = 1.08;
const FLIP_START = 0.34;
const FLIP_DUR = 0.7;
const REVEAL_AT = 1.12;
const FOOT_DUR = 0.16;
const BACKDROP_START = 1.14;
const BACKDROP_DUR = 0.28;
const GLIDE_START = 1.14;
const GLIDE_DUR = 0.38;
const FADE_START = 1.48;
const FADE_DUR = 0.22;
const HOME_END = 1.72;
const SUBPAGE_LIFT_DUR = 0.26;
const SUBPAGE_END = 1.44;

// Limita avanço máximo por frame a 32ms durante o carregamento (impede salto 00% -> 100%)
// e permite até 65ms na fase de dissolve para finalizar sempre com agilidade mesmo em CPU lenta
const MAX_LOAD_DT = 0.032;
const MAX_REVEAL_DT = 0.065;

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeInOutQuad(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeInOutCubic(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

function easeInCubic(x: number): number {
  const t = clamp01(x);
  return t * t * t;
}

// Curva de estúdio equivalente ao lbEase (cubic-bezier(0.22, 1, 0.36, 1))
function easeLb(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3.6);
}

/**
 * Preloader Determinístico Ultra-Clean (Desktop + Mobile iOS/Android):
 * - Motor próprio rAF com delta clamped (<= 32ms/quadro): imune ao gsap.ticker.lagSmoothing(0),
 *   a travamentos de hidratação/compilação mobile ou a abas retomadas após longos períodos em segundo plano.
 * - Aguarda decodificação das duas imagens WebP (limite máx. 480ms) para nunca piscar vazio nem pular o giro 3D.
 * - Emite `lb:preloader-reveal` no instante exato em que 100% trava, sincronizando Hero, 3D Traveler e SmoothScroll
 *   sem timers hardcoded e sem bloquear a GPU durante o carregamento.
 */
export function Preloader() {
  const pathname = usePathname();
  const isBioRoute = pathname === "/bio";
  const [done, setDone] = useState(isBioRoute);
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const phoneWrapRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const footerBarRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  // Antes da primeira pintura no cliente: trava estado visual preto + fase "loading" sem flash de 1 frame
  useIsomorphicLayoutEffect(() => {
    if (isBioRoute || !motionEnabled() || window.__lbPreloaderDone) return;
    window.__lbPreloaderPhase = "loading";
    document.documentElement.dataset.overlayBlack = "1";
  }, [isBioRoute]);

  useEffect(() => {
    // Na página /bio (Linktree), com reduced-motion ou após já ter concluído: nunca reexibe
    if (isBioRoute || !motionEnabled() || window.__lbPreloaderDone) {
      window.__lbPreloaderPhase = "done";
      window.__lbPreloaderDone = true;
      delete document.documentElement.dataset.overlayBlack;
      const frame = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(frame);
    }

    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;
    let finished = false;
    let revealDispatched = false;
    let lockedByMe = false;
    let rafId = 0;
    let watchdogId = 0;
    let decodeTimer = 0;

    const isHome = window.location.pathname === "/";

    const acquireLock = () => {
      if (!lockedByMe) {
        lockedByMe = true;
        lockScroll(true);
      }
    };

    const releaseLock = () => {
      if (lockedByMe) {
        lockedByMe = false;
        lockScroll(false);
      }
    };

    window.__lbPreloaderPhase = "loading";
    acquireLock();
    document.documentElement.dataset.overlayBlack = "1";
    window.dispatchEvent(new CustomEvent<string | null>("lb:overlay-theme", { detail: "#0A0A0A" }));

    // Aquece silenciosamente o cache HTTP do GLB na Home em segundo plano (zero custo WebGL na main thread)
    if (isHome) {
      fetch("/models/iphone-15-pro.opt.glb", { cache: "force-cache" }).catch(() => {});
    }

    // Estado inicial explícito (evita inconsistência caso StrictMode remonte o efeito)
    if (phoneWrapRef.current) {
      phoneWrapRef.current.style.opacity = "0";
      phoneWrapRef.current.style.transform = "translate3d(0px, 18px, 0px) scale(0.95)";
    }
    if (flipRef.current) {
      flipRef.current.style.transform = "rotateY(0deg)";
    }
    if (barRef.current) {
      barRef.current.style.transform = "scale3d(0, 1, 1)";
    }
    if (pctRef.current) {
      pctRef.current.textContent = "00%";
    }
    if (backdropRef.current) {
      backdropRef.current.style.opacity = "1";
    }
    if (footerBarRef.current) {
      footerBarRef.current.style.opacity = "1";
      footerBarRef.current.style.transform = "translate3d(-50%, 0px, 0px)";
    }

    // Coordenadas de pouso suave no Hero (calculadas somente quando o Hero estiver realmente visível no viewport)
    let canGlideToHero = false;
    let glideDx = 0;
    let glideDy = 0;
    let glideScale = 1;

    const triggerReveal = () => {
      if (revealDispatched) return;
      revealDispatched = true;

      if (pctRef.current) pctRef.current.textContent = "100%";
      if (barRef.current) barRef.current.style.transform = "scale3d(1, 1, 1)";
      if (flipRef.current) flipRef.current.style.transform = "rotateY(180deg)";

      window.__lbPreloaderPhase = "revealing";
      releaseLock();
      delete document.documentElement.dataset.overlayBlack;
      window.dispatchEvent(new CustomEvent<string | null>("lb:overlay-theme", { detail: null }));
      window.dispatchEvent(new Event("lb:preloader-reveal"));

      if (rootRef.current) {
        rootRef.current.style.pointerEvents = "none";
      }

      const phoneEl = phoneWrapRef.current;
      if (isHome && phoneEl && window.scrollY < window.innerHeight * 0.45) {
        const heroSlot = document.querySelector<HTMLElement>('[data-stage-slot="hero"]');
        if (heroSlot) {
          // Reseta transform para identidade antes de medir para garantir precisão de subpixel
          phoneEl.style.transform = "translate3d(0px, 0px, 0px) scale(1)";
          const pRect = phoneEl.getBoundingClientRect();
          const hRect = heroSlot.getBoundingClientRect();
          const slotVisible =
            hRect.height > 40 &&
            pRect.height > 40 &&
            hRect.bottom > 40 &&
            hRect.top < window.innerHeight - 40;

          if (slotVisible) {
            glideDx = hRect.left + hRect.width / 2 - (pRect.left + pRect.width / 2);
            glideDy = hRect.top + hRect.height / 2 - (pRect.top + pRect.height / 2);
            glideScale = Math.max(0.45, Math.min(1.6, (hRect.height * 0.92) / pRect.height));
            canGlideToHero = true;
          }
        }
      }
    };

    const finish = () => {
      if (finished) return;
      finished = true;

      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      window.clearInterval(watchdogId);
      window.clearTimeout(decodeTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pageshow", onPageShow);

      if (!revealDispatched) {
        triggerReveal();
      }

      window.__lbPreloaderPhase = "done";
      window.__lbPreloaderDone = true;
      releaseLock();
      delete document.documentElement.dataset.overlayBlack;
      window.dispatchEvent(new CustomEvent<string | null>("lb:overlay-theme", { detail: null }));
      window.dispatchEvent(new Event("lb:preloader-done"));

      if (!cancelled) {
        setDone(true);
      }
    };

    let t = 0;
    let lastTs = 0;
    let lastRenderedPct = 0;
    let maxBarProgress = 0;
    let started = false;
    let lastObservedT = -1;
    let stalledVisibleMs = 0;
    let totalVisibleMs = 0;

    const paintFrame = (elapsed: number) => {
      const phoneEl = phoneWrapRef.current;
      const flipEl = flipRef.current;
      const barEl = barRef.current;
      const pctEl = pctRef.current;
      const footEl = footerBarRef.current;
      const bgEl = backdropRef.current;

      // 1. Barra azul inferior e contador monotônico (00% -> 100%, nunca salta nem regride)
      if (!revealDispatched) {
        const rawBar = easeInOutQuad(elapsed / BAR_DUR);
        maxBarProgress = Math.max(maxBarProgress, clamp01(rawBar));
        if (barEl) {
          barEl.style.transform = `scale3d(${maxBarProgress}, 1, 1)`;
        }
        const pct = Math.min(100, Math.round(maxBarProgress * 100));
        if (pct !== lastRenderedPct && pctEl) {
          lastRenderedPct = pct;
          pctEl.textContent = `${String(pct).padStart(2, "0")}%`;
        }
      }

      // 2. Giro 3D Frente -> Costas (0deg -> 180deg)
      if (flipEl && !revealDispatched) {
        const flipP = easeInOutCubic((elapsed - FLIP_START) / FLIP_DUR);
        flipEl.style.transform = `rotateY(${flipP * 180}deg)`;
      }

      // 3. Entrada limpa do iPhone antes do reveal
      if (elapsed < REVEAL_AT) {
        if (phoneEl) {
          const pIn = easeLb(elapsed / ENTRANCE_DUR);
          const yIn = (1 - pIn) * 18;
          const sIn = 0.95 + 0.05 * pIn;
          phoneEl.style.opacity = String(pIn);
          phoneEl.style.transform = `translate3d(0px, ${yIn}px, 0px) scale(${sIn})`;
        }
        return;
      }

      // 4. Dispara reveal único ao atingir 100%
      if (!revealDispatched) {
        triggerReveal();
      }

      // 5. Saída da barra inferior mantendo centralização horizontal exata
      if (footEl) {
        const pFoot = easeInCubic((elapsed - REVEAL_AT) / FOOT_DUR);
        footEl.style.opacity = String(1 - pFoot);
        footEl.style.transform = `translate3d(-50%, ${pFoot * 14}px, 0px)`;
      }

      // 6. Dissolve uniforme do fundo preto (sincronizado com a Dynamic Island)
      if (bgEl) {
        const pBg = easeOutCubic((elapsed - BACKDROP_START) / BACKDROP_DUR);
        bgEl.style.opacity = String(1 - pBg);
      }

      // 7. Pouso suave do iPhone no Hero (ou elevação limpa em rotas secundárias / F5 no meio da página)
      if (phoneEl) {
        if (canGlideToHero && window.scrollY < 16) {
          const pGlide = easeLb((elapsed - GLIDE_START) / GLIDE_DUR);
          const x = glideDx * pGlide;
          const y = glideDy * pGlide;
          const s = 1 + (glideScale - 1) * pGlide;
          phoneEl.style.transform = `translate3d(${x}px, ${y}px, 0px) scale(${s})`;

          if (elapsed >= FADE_START) {
            const pFade = easeOutCubic((elapsed - FADE_START) / FADE_DUR);
            phoneEl.style.opacity = String(1 - pFade);
          } else {
            phoneEl.style.opacity = "1";
          }
        } else {
          const pLift = easeInCubic((elapsed - REVEAL_AT) / SUBPAGE_LIFT_DUR);
          phoneEl.style.transform = `translate3d(0px, ${-22 * pLift}px, 0px) scale(${1 - 0.03 * pLift})`;
          phoneEl.style.opacity = String(1 - pLift);
        }
      }
    };

    const step = (now: number) => {
      if (cancelled || finished) return;

      // Pausa limpa enquanto a aba estiver em segundo plano (retoma em visibilitychange sem salto)
      if (document.hidden) {
        rafId = 0;
        lastTs = 0;
        return;
      }

      const maxDt = revealDispatched ? MAX_REVEAL_DT : MAX_LOAD_DT;
      const dt = lastTs === 0 ? 1 / 60 : Math.min(Math.max((now - lastTs) / 1000, 0), maxDt);
      lastTs = now;
      t += dt;

      paintFrame(t);

      const endAt = revealDispatched ? (canGlideToHero ? HOME_END : SUBPAGE_END) : HOME_END;
      if (t >= endAt) {
        finish();
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (cancelled || finished || started) return;
      if (document.hidden) return;
      started = true;
      lastTs = 0;
      rafId = requestAnimationFrame(step);
    };

    let lastWatchTs = performance.now();

    const onVisibilityChange = () => {
      if (cancelled || finished) return;
      lastWatchTs = performance.now();
      if (document.hidden) {
        lastTs = 0;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (imagesReady) {
        if (!started) {
          startLoop();
        } else if (!rafId) {
          lastTs = 0;
          rafId = requestAnimationFrame(step);
        }
      }
    };

    // Segurança contra bfcache do iOS Safari / Android Chrome ao voltar para a página depois de muito tempo
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted && !finished) {
        finish();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pageshow", onPageShow);

    // Watchdog em tempo real visível (imune a throttling de setInterval e nunca dispara em aba oculta)
    watchdogId = window.setInterval(() => {
      const nowWatch = performance.now();
      const watchDt = Math.min(Math.max(nowWatch - lastWatchTs, 0), 1500);
      lastWatchTs = nowWatch;
      if (cancelled || finished || document.hidden) return;

      totalVisibleMs += watchDt;
      if (started) {
        if (t === lastObservedT) {
          stalledVisibleMs += watchDt;
        } else {
          stalledVisibleMs = 0;
          lastObservedT = t;
        }
      }
      if (stalledVisibleMs >= 1800 || totalVisibleMs >= 4200) {
        finish();
      }
    }, 250);

    // Aguarda decodificação rápida das 2 faces WebP do iPhone (teto de 320ms para resposta imediata)
    let imagesReady = false;
    const onImagesReady = () => {
      if (cancelled || finished || imagesReady) return;
      imagesReady = true;
      window.clearTimeout(decodeTimer);
      startLoop();
    };

    const imgs = Array.from(root.querySelectorAll<HTMLImageElement>("img"));
    const waitAllImages = Promise.all(
      imgs.map((img) => {
        if (img.complete && img.naturalWidth > 0) {
          return typeof img.decode === "function" ? img.decode().catch(() => {}) : Promise.resolve();
        }
        return new Promise<void>((resolve) => {
          const doneImg = () => {
            if (typeof img.decode === "function") {
              img.decode().catch(() => {}).finally(resolve);
            } else {
              resolve();
            }
          };
          img.addEventListener("load", doneImg, { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        });
      }),
    );

    decodeTimer = window.setTimeout(onImagesReady, 320);
    waitAllImages.then(onImagesReady);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.clearInterval(watchdogId);
      window.clearTimeout(decodeTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pageshow", onPageShow);
      releaseLock();
      if (!finished) {
        delete document.documentElement.dataset.overlayBlack;
      }
    };
  }, [isBioRoute]);

  if (done || isBioRoute) return null;

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true">
      <div ref={backdropRef} className="preloader-backdrop" />

      <div ref={phoneWrapRef} className="preloader-phone-stage">
        <div ref={flipRef} className="preloader-flip">
          <div className="preloader-face preloader-face-front">
            <Image
              src="/images/hero/iphone-15-pro-poster.webp"
              alt=""
              width={900}
              height={1125}
              priority
              unoptimized
            />
          </div>
          <div className="preloader-face preloader-face-back">
            <Image
              src="/images/hero/iphone-15-pro-back-cutout.webp"
              alt=""
              width={900}
              height={1125}
              priority
              unoptimized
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

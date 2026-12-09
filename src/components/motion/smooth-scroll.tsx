"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, SplitText, isLowPower, isTouch, setLenis } from "@/lib/gsap";
import { useMotionEnabled } from "./motion-preference";

declare global {
  interface Window {
    __lbScroll?: {
      velocity: number;
      progress: number;
    };
  }
}

/**
 * Lenis físico (lerp tátil exclusivo desktop pointer:fine) + barra fina de progresso GPU +
 * telemetria de velocidade para cursor/marquee + motor declarativo GSAP otimizado para scroll rápido:
 *  - fastScrollEnd: 1400 conclui textos e blocos instantaneamente quando o usuário desce rápido (zero tela vazia/atraso)
 *  - No ritmo normal de leitura, mantém toda a assinatura Sushi Kaisō (±7° stamp) e parallax 1:1
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const enabled = useMotionEnabled();
  const railRef = useRef<HTMLSpanElement>(null);

  // 1. Lenis físico (lerp) + barra superior de progresso GPU + telemetria de velocidade
  useEffect(() => {
    const mm = gsap.matchMedia();
    let usingLenis = false;

    const bus = (window.__lbScroll = { velocity: 0, progress: 0 });

    const paintRail = (progress: number) => {
      const clamped = progress < 0 ? 0 : progress > 1 ? 1 : progress;
      bus.progress = clamped;
      if (railRef.current) {
        railRef.current.style.transform = `scale3d(${clamped}, 1, 1)`;
      }
    };

    // Fallback leve de progresso e velocidade para mobile/touch (ou quando Lenis não está ativo)
    let nativeRaf = 0;
    let lastNativeY = window.scrollY;
    let lastNativeT = performance.now();
    let decayTimer = 0;

    const syncNative = () => {
      nativeRaf = 0;
      if (usingLenis) return;
      const now = performance.now();
      const y = window.scrollY;
      const dt = Math.max(8, now - lastNativeT);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bus.velocity = Math.max(-90, Math.min(90, ((y - lastNativeY) / dt) * 16.6));
      lastNativeY = y;
      lastNativeT = now;
      paintRail(y / max);

      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        if (!usingLenis) bus.velocity = 0;
      }, 90);
    };

    const onNativeScroll = () => {
      if (!usingLenis && !nativeRaf) nativeRaf = requestAnimationFrame(syncNative);
    };
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    paintRail(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));

    if (enabled) {
      mm.add("(min-width: 1024px) and (pointer: fine)", () => {
        let alive = true;
        let destroy: (() => void) | undefined;

        import("lenis").then(({ default: Lenis }) => {
          if (!alive) return;
          // lerp físico: resposta imediata no 1º clique da rodinha + desaceleração magnética palpável
          const lenis = new Lenis({
            lerp: 0.088,
            wheelMultiplier: 1.05,
            smoothWheel: true,
            autoRaf: false,
            anchors: true,
          });
          usingLenis = true;

          const tick = (t: number) => {
            if (!document.hidden) lenis.raf(t * 1000);
          };

          lenis.on("scroll", (e: { velocity?: number; progress?: number }) => {
            bus.velocity = typeof e.velocity === "number" ? e.velocity : 0;
            paintRail(typeof e.progress === "number" ? e.progress : 0);
            ScrollTrigger.update();
          });

          gsap.ticker.add(tick);
          setLenis(lenis);

          destroy = () => {
            usingLenis = false;
            bus.velocity = 0;
            gsap.ticker.remove(tick);
            lenis.destroy();
            setLenis(null);
          };
        });

        return () => {
          alive = false;
          destroy?.();
        };
      });
    }

    let lastW = window.innerWidth;
    let resizeTimer = 0;
    let orientTimer = 0;

    const notifyRefresh = () => {
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("lb:refresh"));
    };

    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(notifyRefresh, 180);
    };

    const onOrientation = () => {
      window.clearTimeout(orientTimer);
      orientTimer = window.setTimeout(notifyRefresh, 280);
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onOrientation, { passive: true });

    return () => {
      if (nativeRaf) cancelAnimationFrame(nativeRaf);
      window.clearTimeout(decayTimer);
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientation);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(orientTimer);
      mm.revert();
    };
  }, [enabled]);

  // Zera barra de progresso ao trocar de rota
  useEffect(() => {
    if (railRef.current) railRef.current.style.transform = "scale3d(0, 1, 1)";
    if (window.__lbScroll) {
      window.__lbScroll.progress = 0;
      window.__lbScroll.velocity = 0;
    }
  }, [pathname]);

  // 2. Motor declarativo por rota (ágil, nítido e imune a atraso em scroll muito rápido)
  useEffect(() => {
    if (!enabled) return;
    let disposed = false;
    let ctx: gsap.Context | undefined;
    const touch = isTouch();
    const low = isLowPower();

    const setup = () => {
      if (disposed) return;
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          if (el.closest("[data-hero]")) return;
          // Nunca oculta em opacity:0 — evita sensação de tela vazia ou carregamento lento ao descer rápido
          gsap.fromTo(
            el,
            { y: touch ? 14 : 20, opacity: touch ? 0.9 : 0.32 },
            {
              y: 0,
              opacity: 1,
              duration: touch ? 0.34 : 0.44,
              delay: touch ? 0 : Math.min(0.12, Number(el.dataset.reveal) || 0),
              ease: "lbEase",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: el,
                start: "top 97%",
                once: true,
                fastScrollEnd: 1400,
              },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          if (el.closest("[data-hero]")) return;
          // Assinatura Sushi Kaisō com "words" (nunca quebra palavras) + fastScrollEnd numérico para scroll rápido instantâneo
          const self = SplitText.create(el, {
            type: "lines,words,chars",
            mask: "lines",
          });
          self.masks?.forEach((m) => {
            const mask = m as HTMLElement;
            mask.style.paddingBottom = "0.14em";
            mask.style.marginBottom = "-0.14em";
            mask.style.paddingTop = "0.08em";
            mask.style.marginTop = "-0.08em";
          });
          gsap.from(self.chars, {
            yPercent: 112,
            rotation: (i: number) => (i % 2 ? 7 : -7),
            duration: touch ? 0.4 : 0.56,
            ease: "lbEase",
            stagger: touch ? 0.008 : 0.014,
            clearProps: "transform",
            onComplete: () => {
              self.masks?.forEach((m) => {
                (m as HTMLElement).style.overflow = "visible";
              });
            },
            scrollTrigger: {
              trigger: el,
              start: touch ? "top 98%" : "top 96%",
              once: true,
              fastScrollEnd: 1400,
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
          if (el.closest("[data-hero]")) return;
          const self = SplitText.create(el, {
            type: "lines,words,chars",
            mask: "lines",
          });
          self.masks?.forEach((m) => {
            const mask = m as HTMLElement;
            mask.style.paddingBottom = "0.14em";
            mask.style.marginBottom = "-0.14em";
          });
          gsap.from(self.chars, {
            yPercent: 110,
            rotation: (i: number) => (i % 2 ? 5 : -5),
            duration: touch ? 0.38 : 0.52,
            stagger: touch ? 0.008 : 0.012,
            ease: "lbEase",
            clearProps: "transform",
            onComplete: () => {
              self.masks?.forEach((m) => {
                (m as HTMLElement).style.overflow = "visible";
              });
            },
            scrollTrigger: {
              trigger: el,
              start: touch ? "top 98%" : "top 96%",
              once: true,
              fastScrollEnd: 1400,
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
          const split = SplitText.create(el, { type: "words" });
          gsap.fromTo(
            split.words,
            { opacity: touch ? 0.4 : 0.2 },
            {
              opacity: 1,
              stagger: 0.08,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                end: "bottom 50%",
                scrub: true,
              },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
          if (touch) {
            gsap.fromTo(
              el,
              { y: 12, scale: 0.99 },
              {
                y: 0,
                scale: 1,
                duration: 0.36,
                ease: "lbEase",
                clearProps: "transform",
                scrollTrigger: { trigger: el, start: "top 98%", once: true, fastScrollEnd: 1400 },
              },
            );
            return;
          }
          const img = el.querySelector("img");
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: "top 95%",
              once: true,
              fastScrollEnd: 1400,
            },
          });
          tl.fromTo(
            el,
            { clipPath: "inset(35% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.58,
              ease: "lbCurtain",
              clearProps: "clipPath",
            },
          );
          if (img) {
            tl.fromTo(
              img,
              { scale: 1.08 },
              {
                scale: 1,
                duration: 0.72,
                ease: "power3.out",
                clearProps: "transform",
              },
              0,
            );
          }
        });

        gsap.utils.toArray<SVGGeometryElement>("[data-draw]").forEach((path) => {
          const len = path.getTotalLength();
          gsap.fromTo(
            path,
            { strokeDasharray: len, strokeDashoffset: len },
            {
              strokeDashoffset: 0,
              duration: touch ? 0.55 : 0.85,
              ease: "power2.inOut",
              scrollTrigger: {
                trigger: path,
                start: "top 96%",
                once: true,
                fastScrollEnd: 1400,
              },
            },
          );
        });

        if (!low) {
          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
            const amt = (Number(el.dataset.parallax) || 28) * (touch ? 0.55 : 1);
            gsap.fromTo(
              el,
              { y: amt },
              {
                y: -amt,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
        }

        // Ondas senoidais vivas 1:1 com o scroll físico (scrub: true)
        gsap.utils.toArray<HTMLElement>("[data-wave-track]").forEach((el) => {
          const dir = el.dataset.waveTrack === "right" ? 1 : -1;
          gsap.fromTo(
            el,
            { xPercent: dir === -1 ? 0 : -36 },
            {
              xPercent: dir === -1 ? -36 : 0,
              ease: "none",
              scrollTrigger: {
                trigger: el.parentElement ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
      });

      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("lb:refresh"));
    };

    let idleId = 0;
    let idleTimer = 0;
    let preloaderWaitTimer = 0;
    let scheduled = false;

    const scheduleSetup = () => {
      if (disposed || scheduled) return;
      scheduled = true;
      window.removeEventListener("lb:preloader-done", scheduleSetup);
      window.clearTimeout(preloaderWaitTimer);
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(setup, { timeout: 220 });
      } else {
        idleTimer = globalThis.setTimeout(setup, 60) as unknown as number;
      }
    };

    const raf = requestAnimationFrame(() => {
      document.fonts.ready.then(() => {
        if (disposed) return;
        const waitingForPreloader =
          pathname !== "/bio" &&
          !window.__lbPreloaderDone &&
          window.__lbPreloaderPhase !== "done";
        if (waitingForPreloader) {
          window.addEventListener("lb:preloader-done", scheduleSetup, { once: true });
          preloaderWaitTimer = window.setTimeout(scheduleSetup, 4500);
        } else {
          scheduleSetup();
        }
      });
    });

    const onLoad = () => {
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("lb:refresh"));
    };
    window.addEventListener("load", onLoad, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      globalThis.clearTimeout(idleTimer);
      window.clearTimeout(preloaderWaitTimer);
      window.removeEventListener("lb:preloader-done", scheduleSetup);
      window.removeEventListener("load", onLoad);
      ctx?.revert();
    };
  }, [pathname, enabled]);

  return (
    <>
      {enabled && pathname !== "/bio" && (
        <div className="scroll-progress" aria-hidden="true">
          <span ref={railRef} className="scroll-progress-bar" />
        </div>
      )}
      {children}
    </>
  );
}

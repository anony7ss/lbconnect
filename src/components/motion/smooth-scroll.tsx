"use client";
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, SplitText, isLowPower, isTouch, motion, setLenis } from "@/lib/gsap";
import { useMotionEnabled } from "./motion-preference";

/**
 * Lenis (exclusivo desktop pointer:fine) + trava de scroll ref-counted + motor declarativo GSAP:
 *  [data-split]    títulos de alto impacto por linhas/caracteres mascarados
 *  [data-lines]    títulos H2 por linhas mascaradas
 *  [data-words]    manifesto iluminado palavra por palavra no scroll (scrub)
 *  [data-reveal]   bloco sobe e aparece (valor opcional = atraso em segundos)
 *  [data-clip]     fotografia revelada por cortina vertical + contra-zoom
 *  [data-parallax] deslocamento vertical contínuo (desligado em isLowPower)
 *  [data-draw]     traço SVG técnico desenhado na entrada
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const enabled = useMotionEnabled();

  // 1. Lenis desktop-only + ref-counted scroll lock + resize width-only
  useEffect(() => {
    const mm = gsap.matchMedia();
    let lockCount = 0;
    let lenisApi: { stop: () => void; start: () => void } | null = null;

    const applyNativeLock = (locked: boolean) => {
      const val = locked ? "hidden" : "";
      document.documentElement.style.overflow = val;
      document.body.style.overflow = val;
      document.documentElement.style.overscrollBehavior = locked ? "none" : "";
    };

    const onLock = (e: Event) => {
      const detail = Boolean((e as CustomEvent<boolean>).detail);
      lockCount = Math.max(0, lockCount + (detail ? 1 : -1));
      const locked = lockCount > 0;
      if (lenisApi) {
        if (locked) lenisApi.stop();
        else lenisApi.start();
      }
      applyNativeLock(locked);
    };

    window.addEventListener("lb:scroll-lock", onLock);

    if (enabled) {
      mm.add("(min-width: 1024px) and (pointer: fine)", () => {
        let alive = true;
        let destroy: (() => void) | undefined;

        import("lenis").then(({ default: Lenis }) => {
          if (!alive) return;
          const lenis = new Lenis({
            duration: 1.14,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            wheelMultiplier: 0.9,
            smoothWheel: true,
            autoRaf: false,
            anchors: true,
          });
          const tick = (t: number) => {
            if (!document.hidden) lenis.raf(t * 1000);
          };
          lenis.on("scroll", ScrollTrigger.update);
          gsap.ticker.add(tick);
          setLenis(lenis);
          lenisApi = lenis;
          if (lockCount > 0) lenis.stop();

          destroy = () => {
            gsap.ticker.remove(tick);
            lenis.destroy();
            setLenis(null);
            lenisApi = null;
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
      window.removeEventListener("lb:scroll-lock", onLock);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientation);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(orientTimer);
      applyNativeLock(false);
      mm.revert();
    };
  }, [enabled]);

  // 2. Motor declarativo por rota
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
          if (touch) {
            // No mobile, nunca oculta o bloco em opacity:0 (impede seções vazias em scroll muito rápido)
            gsap.fromTo(
              el,
              { y: 16, opacity: 0.88 },
              {
                y: 0,
                opacity: 1,
                duration: 0.42,
                ease: "lbEase",
                clearProps: "transform,opacity",
                scrollTrigger: { trigger: el, start: "top 98%", once: true, fastScrollEnd: true },
              },
            );
            return;
          }
          gsap.from(el, {
            y: 34,
            autoAlpha: 0,
            duration: motion.reveal,
            delay: Number(el.dataset.reveal) || 0,
            ease: "lbEase",
            clearProps: "transform,opacity,visibility",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
              fastScrollEnd: true,
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          if (el.closest("[data-hero]")) return;
          // Assinatura Sushi Kaisō: letras caem/sobem como carimbo alternando ±7° (com fastScrollEnd contra seções vazias)
          SplitText.create(el, {
            type: "lines,chars",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              self.masks?.forEach((m) => {
                const mask = m as HTMLElement;
                mask.style.paddingBottom = "0.14em";
                mask.style.marginBottom = "-0.14em";
                mask.style.paddingTop = "0.08em";
                mask.style.marginTop = "-0.08em";
              });
              return gsap.from(self.chars, {
                yPercent: 115,
                rotation: (i: number) => (i % 2 ? 7 : -7),
                duration: touch ? 0.62 : 0.85,
                ease: "lbEase",
                stagger: touch ? 0.015 : 0.025,
                clearProps: "transform",
                onComplete: () => {
                  self.masks?.forEach((m) => {
                    (m as HTMLElement).style.overflow = "visible";
                  });
                },
                scrollTrigger: {
                  trigger: el,
                  start: touch ? "top 97%" : "top 90%",
                  once: true,
                  fastScrollEnd: true,
                },
              });
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
          if (el.closest("[data-hero]")) return;
          SplitText.create(el, {
            type: "lines,chars",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              self.masks?.forEach((m) => {
                const mask = m as HTMLElement;
                mask.style.paddingBottom = "0.14em";
                mask.style.marginBottom = "-0.14em";
              });
              return gsap.from(self.chars, {
                yPercent: 112,
                rotation: (i: number) => (i % 2 ? 5 : -5),
                duration: touch ? 0.58 : 0.78,
                stagger: touch ? 0.012 : 0.02,
                ease: "lbEase",
                clearProps: "transform",
                onComplete: () => {
                  self.masks?.forEach((m) => {
                    (m as HTMLElement).style.overflow = "visible";
                  });
                },
                scrollTrigger: {
                  trigger: el,
                  start: touch ? "top 97%" : "top 90%",
                  once: true,
                  fastScrollEnd: true,
                },
              });
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
          const split = SplitText.create(el, { type: "words" });
          gsap.fromTo(
            split.words,
            { opacity: touch ? 0.36 : 0.16 },
            {
              opacity: 1,
              stagger: 0.08,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                end: "bottom 52%",
                scrub: true,
              },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
          if (touch) {
            // No mobile nunca recorta em inset(100%) — evita cards vazios em flick rápido
            gsap.fromTo(
              el,
              { y: 16, scale: 0.985 },
              {
                y: 0,
                scale: 1,
                duration: 0.46,
                ease: "lbEase",
                clearProps: "transform",
                scrollTrigger: { trigger: el, start: "top 98%", once: true, fastScrollEnd: true },
              },
            );
            return;
          }
          const img = el.querySelector("img");
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
              fastScrollEnd: true,
            },
          });
          tl.fromTo(
            el,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: motion.curtain,
              ease: "lbCurtain",
              clearProps: "clipPath",
            },
          );
          if (img) {
            tl.fromTo(
              img,
              { scale: 1.14 },
              {
                scale: 1,
                duration: motion.curtain + 0.3,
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
              duration: touch ? 0.7 : 1.1,
              ease: "power2.inOut",
              scrollTrigger: {
                trigger: path,
                start: touch ? "top 98%" : "top 90%",
                once: true,
                fastScrollEnd: true,
              },
            },
          );
        });

        if (!low) {
          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
            const amt = (Number(el.dataset.parallax) || 28) * (touch ? 0.5 : 1);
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

        // Ondas senoidais vivas 1:1 com o scroll suave do Lenis (scrub: true evita duplo atraso/stutter no PC)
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

    const raf = requestAnimationFrame(() => {
      document.fonts.ready.then(setup);
    });

    const onLoad = () => {
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("lb:refresh"));
    };
    window.addEventListener("load", onLoad, { passive: true });

    // Rede de segurança anti-seção vazia apenas em touch (no PC evita getBoundingClientRect durante desaceleração do Lenis)
    let settleTimer = 0;
    const ensureVisibleOnSettle = () => {
      if (!touch) return;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        const vh = window.innerHeight;
        document.querySelectorAll<HTMLElement>("[data-reveal], [data-clip]").forEach((el) => {
          if (el.closest("[data-hero]")) return;
          const rect = el.getBoundingClientRect();
          if (rect.top < vh * 1.05) {
            if (el.style.opacity === "0" || el.style.visibility === "hidden") {
              gsap.killTweensOf(el);
              gsap.set(el, { clearProps: "opacity,visibility,transform" });
            }
            if (el.style.clipPath && el.style.clipPath.includes("100%")) {
              gsap.killTweensOf(el);
              gsap.set(el, { clearProps: "clipPath" });
            }
          }
        });
      }, 150);
    };
    if (touch) window.addEventListener("scroll", ensureVisibleOnSettle, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      window.removeEventListener("load", onLoad);
      if (touch) window.removeEventListener("scroll", ensureVisibleOnSettle);
      ctx?.revert();
    };
  }, [pathname, enabled]);

  return <>{children}</>;
}

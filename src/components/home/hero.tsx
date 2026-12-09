"use client";
import { useEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { gsap, ScrollTrigger, SplitText, motionEnabled, useGSAP } from "@/lib/gsap";
import { useMotionEnabled } from "@/components/motion/motion-preference";
import { TransitionLink } from "@/providers/transition-provider";
import { IPhoneStageLoader } from "@/components/three/iphone-stage-loader";
import { createHeroStageState } from "@/components/three/hero-stage-state";
import { useHome3D } from "@/components/three/home-3d-context";
import { ArrowRight } from "@/components/ui/icons";

/**
 * Hero Ultra-Clean P&B (fusão direta do Hero do Brasa + Sushi Kaisō):
 * - Fundo branco puro (#FFFFFF) + disco de estúdio cinza suave (#F5F5F7)
 * - Na primeira entrada ou F5: Preloader abre -> título revela limpo -> iPhone 3D surge aos 2.0s
 * - iPhone 15 Pro 3D real interativo (arraste 360° mouse/touch) que desce entre as seções ao rolar
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const modelWrapRef = useRef<HTMLDivElement>(null);
  const fallbackStateRef = useRef(createHeroStageState());
  const home3d = useHome3D();
  const stageStateRef = home3d?.stateRef ?? fallbackStateRef;
  const [inView, setInView] = useState(true);
  const enabled = useMotionEnabled();
  const usesTraveler = Boolean(home3d?.isDesktopTraveler);

  useEffect(() => {
    stageStateRef.current.isReduced = !enabled;
  }, [enabled, stageStateRef]);

  useGSAP(
    () => {
      const rootEl = sectionRef.current;
      if (!rootEl) return;

      // Só observa visibilidade local se o Traveler unificado não estiver ativo (evita re-render mid-scroll do Hero!)
      const visTrigger = !usesTraveler
        ? ScrollTrigger.create({
            trigger: rootEl,
            start: "top bottom",
            end: "bottom top",
            onEnter: () => setInView(true),
            onEnterBack: () => setInView(true),
            onLeave: () => setInView(false),
            onLeaveBack: () => setInView(false),
          })
        : null;

      if (!enabled) {
        stageStateRef.current.progress = 0;
        if (modelWrapRef.current) {
          gsap.set(modelWrapRef.current, { clearProps: "opacity,visibility,transform" });
        }
        return () => visTrigger?.kill();
      }

      const waitingForPreloader =
        !window.__lbPreloaderDone &&
        window.__lbPreloaderPhase !== "revealing" &&
        window.__lbPreloaderPhase !== "done";
      const canReceiveGlide = waitingForPreloader && window.scrollY < window.innerHeight * 0.45;

      if (canReceiveGlide && modelWrapRef.current) {
        gsap.set(modelWrapRef.current, { autoAlpha: 0, scale: 0.98 });
      }

      let disposed = false;
      let started = false;
      let fontsReady = false;
      let revealReady = !waitingForPreloader;
      let ctx: gsap.Context | undefined;
      let failsafeTimer = 0;

      const startHero = () => {
        if (disposed || started || !fontsReady || !revealReady || !sectionRef.current || !motionEnabled()) {
          return;
        }
        started = true;
        window.clearTimeout(failsafeTimer);
        window.removeEventListener("lb:preloader-reveal", onPreloaderReveal);
        window.removeEventListener("lb:preloader-done", onPreloaderReveal);

        ctx = gsap.context(() => {
          const q = gsap.utils.selector(sectionRef);
          const textDelay = canReceiveGlide ? 0.02 : 0.06;

          const intro = gsap.timeline({ defaults: { ease: "lbEase" } });
          const titleLines = q<HTMLElement>(".hero-title-line");
          titleLines.forEach((line, idx) => {
            const split = SplitText.create(line, {
              type: "lines,words,chars",
              mask: "lines",
              linesClass: "split-line",
            });
            // Assinatura Sushi Kaisō: letras sobem como carimbo alternando ±7°
            intro.fromTo(
              split.chars,
              {
                yPercent: 115,
                rotation: (i: number) => (i % 2 ? 7 : -7),
                opacity: 0,
              },
              {
                yPercent: 0,
                rotation: 0,
                opacity: 1,
                duration: 0.85,
                stagger: 0.032,
                clearProps: "transform,opacity",
                onComplete: () => {
                  split.masks?.forEach((m) => {
                    (m as HTMLElement).style.overflow = "visible";
                  });
                },
              },
              textDelay + idx * 0.14,
            );
          });

          intro
            .from(
              q(".hero-aura, .hero-shadow"),
              {
                scale: 0.82,
                autoAlpha: 0,
                duration: 0.95,
                ease: "power3.out",
                clearProps: "transform,opacity,visibility",
              },
              textDelay,
            )
            .from(
              q(".hero-foot-item"),
              {
                y: 20,
                autoAlpha: 0,
                duration: 0.68,
                stagger: 0.08,
                clearProps: "transform,opacity,visibility",
              },
              textDelay + 0.18,
            );

          if (canReceiveGlide && modelWrapRef.current) {
            intro.to(
              modelWrapRef.current,
              {
                autoAlpha: 1,
                scale: 1,
                duration: 0.28,
                ease: "power2.out",
                clearProps: "opacity,visibility,transform",
              },
              0.3,
            );
          }

          const mm = gsap.matchMedia();

          mm.add("(min-width: 1024px) and (pointer: fine)", () => {
            const onMove = (e: PointerEvent) => {
              stageStateRef.current.pointerX = e.clientX / window.innerWidth - 0.5;
              stageStateRef.current.pointerY = e.clientY / window.innerHeight - 0.5;
            };
            window.addEventListener("pointermove", onMove, { passive: true });
            return () => window.removeEventListener("pointermove", onMove);
          });

          mm.add("(min-width: 1024px)", () => {
            stageStateRef.current.isMobile = false;

            const scrollTl = gsap.timeline({
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top top",
                end: "bottom bottom",
                scrub: true,
                onUpdate: (self) => {
                  if (!usesTraveler) stageStateRef.current.progress = self.progress;
                },
              },
            });

            scrollTl
              .to(q(".hero-line-top"), { xPercent: -12, opacity: 0.16, ease: "none" }, 0)
              .to(q(".hero-line-bot"), { xPercent: 12, opacity: 0.16, ease: "none" }, 0)
              .to(q(".hero-aura"), { scale: 1.18, opacity: 0.55, ease: "none" }, 0)
              .to(q(".hero-shadow"), { scaleX: 0.72, opacity: 0.12, ease: "none" }, 0);
          });

          mm.add("(max-width: 1023px)", () => {
            stageStateRef.current.isMobile = true;

            const scrollTl = gsap.timeline({
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top top",
                end: "bottom bottom",
                scrub: true,
                onUpdate: (self) => {
                  if (!usesTraveler) stageStateRef.current.progress = self.progress;
                },
              },
            });

            scrollTl
              .to(q(".hero-line-top"), { xPercent: -8, opacity: 0.24, ease: "none" }, 0)
              .to(q(".hero-line-bot"), { xPercent: 8, opacity: 0.24, ease: "none" }, 0)
              .to(q(".hero-shadow"), { scaleX: 0.65, opacity: 0.08, ease: "none" }, 0);
          });
        }, sectionRef);
      };

      const onPreloaderReveal = () => {
        revealReady = true;
        startHero();
      };

      if (waitingForPreloader) {
        window.addEventListener("lb:preloader-reveal", onPreloaderReveal, { once: true });
        window.addEventListener("lb:preloader-done", onPreloaderReveal, { once: true });
        failsafeTimer = window.setTimeout(onPreloaderReveal, 4200);
      }

      document.fonts.ready.then(() => {
        fontsReady = true;
        startHero();
      });

      return () => {
        disposed = true;
        window.clearTimeout(failsafeTimer);
        window.removeEventListener("lb:preloader-reveal", onPreloaderReveal);
        window.removeEventListener("lb:preloader-done", onPreloaderReveal);
        visTrigger?.kill();
        ctx?.revert();
      };
    },
    { scope: sectionRef, dependencies: [enabled, usesTraveler], revertOnUpdate: true },
  );

  return (
    <section
      ref={sectionRef}
      className="hero"
      data-hero
      data-nav="dark"
      data-theme-color="#FFFFFF"
    >
      <div className="hero-sticky">
        <div className="container hero-shell">
          <div className="hero-stage">
            <div className="hero-aura" aria-hidden="true" />
            <div className="hero-shadow" aria-hidden="true" />

            <h1 className="hero-title" aria-label="Sua próxima conquista — LB CONNECT Porto Alegre desde 2019">
              <span className="hero-title-line hero-line-top" aria-hidden="true">
                SUA PRÓXIMA
              </span>
              <span className="hero-title-line hero-line-bot" aria-hidden="true">
                CONQUISTA<span className="hero-dot">.</span>
              </span>
            </h1>

            <div ref={modelWrapRef} className="hero-model-wrap">
              <IPhoneStageLoader stateRef={stageStateRef} inView={inView} />
            </div>
          </div>

          <div className="hero-foot">
            <p className="hero-lead hero-foot-item">
              <strong>{brand.slogan}</strong>{" "}
              <span>iPhones novos, seminovos e assistência técnica em Porto Alegre.</span>
            </p>

            <div className="hero-ctas hero-foot-item">
              <TransitionLink href="/catalogo" className="btn btn-dark">
                Explorar iPhones <ArrowRight className="icon icon-sm arrow-move" />
              </TransitionLink>
              <TransitionLink href="/sobre" className="btn btn-ghost-dark">
                Conhecer a loja
              </TransitionLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

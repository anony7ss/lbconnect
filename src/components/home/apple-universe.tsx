"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ecosystemBlocks } from "@/data/ecosystem";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionEnabled } from "@/components/motion/motion-preference";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowRight } from "@/components/ui/icons";

const PLATE_IMAGES: Record<string, string> = {
  "iphones-novos": "/images/hero/iphone-pro-silver-back-cutout.webp",
  "iphones-seminovos": "/images/hero/iphone-15-pro-back-cutout.webp",
  "produtos-apple": "/images/hero/iphone-duo-cutout.webp",
  "assistencia-apple": "/images/hero/iphone-pro-silver-profile-cutout.webp",
};

const WAVE_PATH = "M 60 135 C 240 35, 380 235, 560 135 S 880 35, 1060 135 S 1300 220, 1440 135";

/**
 * Universo Apple (Sushi Kaiten — 4 pratos ligados por linha curva animada):
 * - Desktop (> 960px): 4 colunas + onda SVG desenhada no scroll vertical
 * - Mobile (<= 960px): carrossel horizontal com snap suave + linha curva animada que
 *   preenche em tempo real conforme você desliza para o lado, além de barra/pontos de progresso
 */
export function AppleUniverse() {
  const root = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<SVGPathElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const enabled = useMotionEnabled();
  const confirmed = ecosystemBlocks.filter((b) => b.confirmed);
  const [activeSlide, setActiveSlide] = useState(0);

  // Desktop (> 960px): onda desenhada pelo ScrollTrigger vertical
  useGSAP(
    () => {
      if (!enabled || !root.current || !waveRef.current) return;
      const path = waveRef.current;
      const len = path.getTotalLength();

      const mm = gsap.matchMedia();
      mm.add("(min-width: 961px)", () => {
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".uplate-stage",
            start: "top 82%",
            end: "bottom 42%",
            scrub: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [enabled], revertOnUpdate: true },
  );

  // Mobile (<= 960px): onda SVG + barra de progresso preenchidas em tempo real no swipe horizontal
  useEffect(() => {
    const scroller = scrollerRef.current;
    const path = waveRef.current;
    if (!scroller || !path) return;

    const mq = window.matchMedia("(max-width: 960px)");
    let rafId = 0;
    let totalLen = path.getTotalLength();

    const syncMobileWave = () => {
      rafId = 0;
      if (!mq.matches) return;
      const maxScroll = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
      const progress = Math.max(0, Math.min(1, scroller.scrollLeft / maxScroll));

      // Começa com 20% desenhado saindo do 1º prato e preenche até 100% ao chegar no 4º
      const fillRatio = 0.2 + progress * 0.8;
      path.style.strokeDasharray = `${totalLen}`;
      path.style.strokeDashoffset = `${totalLen * (1 - fillRatio)}`;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${fillRatio})`;
      }

      const idx = Math.round(progress * (confirmed.length - 1));
      setActiveSlide((prev) => (prev === idx ? prev : idx));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncMobileWave);
    };

    const onMediaChange = () => {
      totalLen = path.getTotalLength();
      if (mq.matches) {
        syncMobileWave();
      } else {
        path.style.strokeDasharray = "";
        path.style.strokeDashoffset = "";
      }
    };

    onMediaChange();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", onMediaChange);
    window.addEventListener("resize", onMediaChange, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      scroller.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", onMediaChange);
      window.removeEventListener("resize", onMediaChange);
    };
  }, [confirmed.length]);

  const scrollToSlide = (idx: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const slides = scroller.querySelectorAll<HTMLElement>(".uplate-wrap");
    const target = slides[idx];
    if (!target) return;
    const left = target.offsetLeft - (scroller.clientWidth - target.offsetWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  };

  return (
    <section ref={root} id="universo-apple" className="sec sec-white universe" data-nav="dark" data-theme-color="#FFFFFF">
      <div className="container">
        <div className="sec-head">
          <h2 className="sec-title" data-split>
            Universo <em>Apple.</em>
          </h2>
          <p className="universe-lead" data-reveal>
            Novos, seminovos selecionados, produtos Apple sob consulta e assistência técnica no mesmo endereço.
          </p>
        </div>

        <div ref={scrollerRef} className="uplate-stage" aria-label="Carrossel Universo Apple">
          <div className="uplate-rail">
            <svg className="uplate-wave" viewBox="0 0 1500 270" preserveAspectRatio="none" aria-hidden="true">
              <path className="uplate-wave-ghost" d={WAVE_PATH} />
              <path ref={waveRef} className="uplate-wave-active" d={WAVE_PATH} />
            </svg>

            <div className="uplate-grid">
              {confirmed.map((block) => {
                const img = PLATE_IMAGES[block.id] ?? "/images/hero/iphone-15-pro-poster.webp";
                return (
                  <div key={block.id} className="uplate-wrap">
                    <TransitionLink
                      href={block.href}
                      className="uplate"
                      aria-label={`${block.title} — ${block.ctaLabel}`}
                    >
                      <span className="uplate-inner" aria-hidden="true" />
                      <div className="uplate-img">
                        <Image
                          src={img}
                          alt={block.title}
                          width={360}
                          height={450}
                          loading="eager"
                          sizes="(max-width: 720px) 60vw, 220px"
                        />
                      </div>
                      <span className="uplate-go" aria-hidden="true">
                        <ArrowRight className="icon icon-sm" />
                      </span>
                    </TransitionLink>

                    <div className="uplate-meta">
                      <h3>{block.title}</h3>
                      <p>{block.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="uplate-mobile-nav" aria-label="Progresso do carrossel Universo Apple">
          <div className="uplate-progress-track" aria-hidden="true">
            <span ref={progressBarRef} className="uplate-progress-fill" />
          </div>
          <div className="uplate-dots" role="tablist">
            {confirmed.map((block, idx) => (
              <button
                key={block.id}
                type="button"
                role="tab"
                aria-selected={activeSlide === idx}
                aria-label={`Ir para ${block.title}`}
                className={`uplate-dot${activeSlide === idx ? " is-active" : ""}`}
                onClick={() => scrollToSlide(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

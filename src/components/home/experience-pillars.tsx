"use client";
import { useRef } from "react";
import Image from "next/image";
import { experiencePillars } from "@/data/experience";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMotionEnabled } from "@/components/motion/motion-preference";

const POS = ["c1", "c2", "c3", "c4"] as const;

const WIRES = [
  {
    id: "w1",
    // Topo esquerdo -> lateral superior esquerda do iPhone
    line: "M 342 138 C 404 138, 422 195, 482 195",
    arrow: "M 469 187 L 484 195 L 469 203",
    dot: { cx: 342, cy: 138 },
  },
  {
    id: "w2",
    // Topo direito -> módulo superior direito do iPhone
    line: "M 858 138 C 796 138, 778 185, 718 185",
    arrow: "M 731 177 L 716 185 L 731 193",
    dot: { cx: 858, cy: 138 },
  },
  {
    id: "w3",
    // Base esquerda -> lateral inferior esquerda do iPhone
    line: "M 342 408 C 406 408, 426 352, 486 352",
    arrow: "M 473 344 L 488 352 L 473 360",
    dot: { cx: 342, cy: 408 },
  },
  {
    id: "w4",
    // Base direita -> lateral inferior direita do iPhone
    line: "M 858 408 C 794 408, 774 358, 714 358",
    arrow: "M 727 350 L 712 358 L 727 366",
    dot: { cx: 858, cy: 408 },
  },
] as const;

/**
 * Experiência LB CONNECT (Preto Puro #0A0A0A):
 * - Fios com setas azuis (#38A8F5) desenhados progressivamente no scroll ligando cada pilar ao iPhone central
 * - No desktop com 3D ativo: o próprio iPhone 15 Pro 3D pousa no centro entre os 4 fios!
 * - No mobile: empilhamento limpo com conector vertical discreto
 */
export function ExperiencePillars() {
  const root = useRef<HTMLElement>(null);
  const enabled = useMotionEnabled();
  const pillars = experiencePillars.slice(0, 4);

  useGSAP(
    () => {
      if (!enabled || !root.current) return;
      const q = gsap.utils.selector(root);
      const wireLines = q<SVGPathElement>(".ana-wire-line");
      const wireArrows = q<SVGPathElement>(".ana-wire-arrow");
      const wireDots = q<SVGCircleElement>(".ana-wire-dot");

      wireLines.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      wireArrows.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, opacity: 0 });
      });
      gsap.set(wireDots, { scale: 0, transformOrigin: "50% 50%" });

      const mm = gsap.matchMedia();

      mm.add("(min-width: 961px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top 80%",
            end: "center 42%",
            scrub: true,
          },
        });

        tl.fromTo(q(".ana-device"), { rotation: -12, scale: 0.9 }, { rotation: 10, scale: 1.04, ease: "none" }, 0)
          .fromTo(
            q(".ana-card"),
            { y: 28, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.14, duration: 0.28, ease: "power2.out" },
            0.04,
          );

        WIRES.forEach((_, idx) => {
          const at = 0.08 + idx * 0.16;
          if (wireDots[idx]) {
            tl.to(wireDots[idx], { scale: 1, duration: 0.12, ease: "back.out(2)" }, at);
          }
          if (wireLines[idx]) {
            tl.to(wireLines[idx], { strokeDashoffset: 0, duration: 0.28, ease: "none" }, at + 0.03);
          }
          if (wireArrows[idx]) {
            tl.to(wireArrows[idx], { opacity: 1, strokeDashoffset: 0, duration: 0.14, ease: "power2.out" }, at + 0.26);
          }
        });
      });

      mm.add("(max-width: 960px)", () => {
        gsap.fromTo(
          q(".ana-device"),
          { rotation: -10, scale: 0.9 },
          {
            rotation: 8,
            scale: 1.03,
            ease: "none",
            scrollTrigger: { trigger: ".anatomy-center", start: "top 88%", end: "bottom 25%", scrub: true },
          },
        );

        q(".ana-card").forEach((card) => {
          gsap.fromTo(
            card,
            { y: 12, opacity: 0.9 },
            {
              y: 0,
              opacity: 1,
              duration: 0.34,
              ease: "lbEase",
              clearProps: "transform,opacity",
              scrollTrigger: { trigger: card, start: "top 98%", once: true, fastScrollEnd: 1400 },
            },
          );
        });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [enabled], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="experiencia" className="sec sec-black anatomy" data-nav="light" data-theme-color="#0A0A0A">
      <div className="container">
        <div className="anatomy-head">
          <h2 className="sec-title" data-split>
            O jeito LB de <em>atender.</em>
          </h2>
        </div>

        <div className="anatomy-grid">
          <svg
            className="ana-wires"
            viewBox="0 0 1200 540"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {WIRES.map((w) => (
              <g key={w.id}>
                <path className="ana-wire-ghost" d={w.line} />
                <path className="ana-wire-line" d={w.line} />
                <path className="ana-wire-arrow" d={w.arrow} />
                <circle className="ana-wire-dot" cx={w.dot.cx} cy={w.dot.cy} r="4.5" />
              </g>
            ))}
          </svg>

          <div className="anatomy-center" data-stage-slot="anatomy">
            <div className="ana-device slot-fallback">
              <Image
                src="/images/hero/iphone-15-pro-back-cutout.webp"
                alt="iPhone 15 Pro em destaque no centro da experiência LB CONNECT"
                width={680}
                height={850}
                loading="lazy"
                decoding="async"
                sizes="(max-width: 700px) 70vw, 360px"
              />
            </div>
          </div>

          {pillars.map((pillar, i) => (
            <article key={pillar.number} className={`ana-card ${POS[i]}`}>
              <span className="ana-card-pin" aria-hidden="true" />
              <h3>{pillar.title}</h3>
              <p>{pillar.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

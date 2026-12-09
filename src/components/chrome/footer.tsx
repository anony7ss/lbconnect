"use client";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import { brand, formatPhone, navigation } from "@/config/brand";
import { gsap, isTouch, useGSAP } from "@/lib/gsap";
import { TransitionLink } from "@/providers/transition-provider";
import { useInquiry } from "@/providers/inquiry-provider";
import { MotionToggle, useMotionEnabled } from "@/components/motion/motion-preference";
import { ArrowRight, ArrowUpRight, InstagramIcon, MapPin, WhatsAppIcon } from "@/components/ui/icons";

const WORDMARK_CHARS = "LB CONNECT".split("");

export function Footer() {
  const pathname = usePathname();
  const root = useRef<HTMLElement>(null);
  const enabled = useMotionEnabled();
  const { openInquiry } = useInquiry();

  useGSAP(
    () => {
      if (!enabled || !root.current) return;
      const touch = isTouch();
      gsap.from(".foot-word-ch", {
        yPercent: touch ? 22 : 96,
        stagger: touch ? 0.015 : 0.024,
        duration: touch ? 0.4 : 0.62,
        ease: "lbEase",
        clearProps: "transform",
        scrollTrigger: { trigger: root.current, start: "top 98%", once: true, fastScrollEnd: 1400 },
      });
    },
    { scope: root, dependencies: [pathname, enabled], revertOnUpdate: true },
  );

  // Página /bio possui rodapé minimalista integrado ao cartão Linktree
  if (pathname === "/bio") return null;

  return (
    <footer ref={root} className="foot" data-nav="light" data-theme-color="#0A0A0A">
      <div className="container">
        <div className="foot-top">
          <div className="foot-call">
            <h2 className="foot-title">
              Sua próxima <em>conquista.</em>
            </h2>
            <div className="foot-cta-row">
              <TransitionLink href="/catalogo" className="btn btn-light">
                Ver catálogo <ArrowRight />
              </TransitionLink>
              <button
                type="button"
                className="btn btn-ghost-light"
                onClick={() =>
                  openInquiry({
                    title: "Atendimento LB CONNECT",
                    message: `Olá, ${brand.name}! Gostaria de consultar iPhones disponíveis ou agendar atendimento na loja.`,
                  })
                }
              >
                <WhatsAppIcon className="icon icon-sm" /> WhatsApp
              </button>
            </div>
          </div>

          <nav className="foot-col" aria-label="Navegação do rodapé">
            <span className="foot-col-label">Navegação</span>
            {navigation.map((item) => (
              <TransitionLink key={item.href} href={item.href} className="foot-link">
                {item.label}
              </TransitionLink>
            ))}
          </nav>

          <div className="foot-col">
            <span className="foot-col-label">Loja</span>
            <p className="foot-text">{brand.address}</p>
            <p className="foot-text">{brand.city}</p>
            {brand.hours && <p className="foot-text">{brand.hours}</p>}
            <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" className="foot-link foot-link-inline">
              <MapPin className="icon icon-sm" /> Traçar rota <ArrowUpRight className="icon icon-sm" />
            </a>
          </div>

          <div className="foot-col">
            <span className="foot-col-label">Contato</span>
            {brand.whatsapp ? (
              <a
                href={`https://wa.me/${brand.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="foot-link foot-link-inline"
              >
                <WhatsAppIcon className="icon icon-sm" /> {formatPhone(brand.whatsapp)}
              </a>
            ) : (
              <button
                type="button"
                className="foot-link foot-link-inline"
                onClick={() =>
                  openInquiry({
                    title: "WhatsApp LB CONNECT",
                    message: `Olá, ${brand.name}! Gostaria de falar com a equipe de atendimento.`,
                  })
                }
              >
                <WhatsAppIcon className="icon icon-sm" /> Consultar via WhatsApp
              </button>
            )}

            {brand.instagramUrl && (
              <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" className="foot-link foot-link-inline">
                <InstagramIcon className="icon icon-sm" />
                {brand.instagramHandle ?? "Instagram"}
                <ArrowUpRight className="icon icon-sm" />
              </a>
            )}
            {brand.email && (
              <a href={`mailto:${brand.email}`} className="foot-link">
                {brand.email}
              </a>
            )}
          </div>
        </div>

        <div className="foot-word" aria-hidden="true">
          {WORDMARK_CHARS.map((ch, i) => (
            <span key={`${ch}-${i}`} className="foot-word-mask">
              <span className="foot-word-ch">{ch === " " ? "\u00A0" : ch}</span>
            </span>
          ))}
        </div>

        <div className="foot-bottom">
          <span>
            © {brand.foundedYear}–{Math.max(2026, new Date().getFullYear())} {brand.name} · {brand.city} · Todos os
            direitos reservados.
          </span>
          <div className="foot-meta">
            <MotionToggle />
            <nav className="foot-legal" aria-label="Links legais">
              <TransitionLink href="/privacidade">Privacidade</TransitionLink>
              <TransitionLink href="/termos">Termos</TransitionLink>
              <TransitionLink href="/cookies">Cookies</TransitionLink>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}

"use client";
import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { useInquiry } from "@/providers/inquiry-provider";
import { Showcase3DStage } from "@/components/three/showcase-3d-stage";
import { ArrowRight, WhatsAppIcon } from "@/components/ui/icons";

/**
 * Bloco Final de Conversão (inspirado diretamente no FinalCTA do Brasa):
 * - Título monumental Chango à esquerda + CTA limpo
 * - iPhone Duo dobrável em 3D interativo 360° (com alternância Meia dobra / Tela aberta) flutuando à direita
 */
export function FinalCta() {
  const { openInquiry } = useInquiry();

  return (
    <section className="sec sec-soft final-cta" data-nav="dark" data-theme-color="#EAECEF">
      <div className="container final-cta-grid">
        <div className="final-cta-copy">
          <h2 className="final-cta-title" data-split>
            Pronto para o seu
            <br />
            <em>próximo Apple?</em>
          </h2>

          <div className="final-cta-actions" data-reveal="0.08">
            <TransitionLink href="/catalogo" className="btn btn-dark">
              Explorar catálogo <ArrowRight className="icon icon-sm arrow-move" />
            </TransitionLink>
            <button
              type="button"
              className="btn btn-ghost-dark"
              onClick={() =>
                openInquiry({
                  title: "Consultar aparelhos disponíveis",
                  message: `Olá, ${brand.name}! Gostaria de consultar modelos e condições disponíveis.`,
                })
              }
            >
              <WhatsAppIcon className="icon icon-sm" /> Falar no WhatsApp
            </button>
          </div>
        </div>

        <div className="final-cta-media final-cta-media-3d" data-parallax="18">
          <Showcase3DStage
            model="duo"
            theme="light"
            showDuoToggle
            fallbackSrc="/images/hero/iphone-duo-cutout.webp"
            fallbackAlt="iPhone Duo dobrável em 3D interativo — LB CONNECT"
          />
        </div>
      </div>
    </section>
  );
}

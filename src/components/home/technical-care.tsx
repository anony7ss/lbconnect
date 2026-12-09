"use client";
import { brand } from "@/config/brand";
import { assistanceSteps } from "@/data/assistance";
import { TransitionLink } from "@/providers/transition-provider";
import { useInquiry } from "@/providers/inquiry-provider";
import { Showcase3DStage } from "@/components/three/showcase-3d-stage";
import { ArrowRight, WhatsAppIcon } from "@/components/ui/icons";

/**
 * Assistência Técnica (split assimétrico em Preto Puro #0A0A0A):
 * - Contraste forte com Universo Apple (Branco) e Localização (Branco)
 * - Esquerda: iPhone Pro Prata em 3D interativo 360° brilhando sobre o fundo preto puro + traço pontilhado
 * - Direita: título Chango branco, 3 etapas limpas e CTA em pill branco
 */
export function TechnicalCare() {
  const { openInquiry } = useInquiry();

  return (
    <section id="assistencia" className="sec sec-black care" data-nav="light" data-theme-color="#0A0A0A">
      <div className="container care-grid">
        <div className="care-art">
          <svg className="care-trail" viewBox="0 0 620 330" aria-hidden="true">
            <path d="M10 270c140 0 40-190 210-115S470 250 520 75" data-draw />
            <path d="m498 84 22-11 8 24" data-draw />
          </svg>

          <div className="care-card care-card-3d" data-parallax="14">
            <Showcase3DStage
              model="silver"
              theme="dark"
              fallbackSrc="/images/hero/iphone-pro-silver-back-cutout.webp"
              fallbackAlt="iPhone Pro Prata em 3D interativo — Assistência Técnica LB CONNECT"
            />
          </div>
        </div>

        <div className="care-copy">
          <h2 className="sec-title" data-split>
            Assistência técnica
            <br />
            <em>de verdade.</em>
          </h2>
          <p className="care-lead" data-reveal>
            Avaliação clara, atendimento próximo e acompanhamento direto em nossa loja física em Porto Alegre.
          </p>

          <ul className="care-steps" data-reveal="0.06">
            {assistanceSteps.map((step) => (
              <li key={step.index}>
                <strong>{step.title}</strong>
                <span>{step.description}</span>
              </li>
            ))}
          </ul>

          <div className="care-actions" data-reveal="0.12">
            <button
              type="button"
              className="btn btn-light"
              onClick={() =>
                openInquiry({
                  title: "Solicitar Assistência Técnica",
                  message: `Olá, ${brand.name}! Gostaria de solicitar informações sobre assistência técnica para o meu aparelho Apple.`,
                })
              }
            >
              <WhatsAppIcon className="icon icon-sm" /> Solicitar atendimento
            </button>

            <TransitionLink href="/assistencia" className="text-link text-link-light">
              Detalhes da assistência <ArrowRight />
            </TransitionLink>
          </div>
        </div>
      </div>
    </section>
  );
}

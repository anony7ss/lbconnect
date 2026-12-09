"use client";
import Image from "next/image";
import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowRight } from "@/components/ui/icons";

/**
 * Manifesto Editorial (fusão Sushi Editorial [data-words] + palco 3D vivo):
 * - No desktop com 3D ativo: o próprio iPhone 15 Pro 3D desce fisicamente do Hero até o palco esquerdo
 * - No mobile / reduced-motion: exibe o recorte transparente limpo sem fundo com parallax suave
 */
export function Manifesto() {
  return (
    <section id="manifesto" className="sec sec-white editorial" data-nav="dark" data-theme-color="#FFFFFF">
      <div className="container">
        <div className="ed-top">
          <p className="ed-manifesto" data-words>
            {brand.slogan} Curadoria rigorosa, procedência real e atendimento pessoal em cada Apple entregue em Porto
            Alegre.
          </p>
        </div>

        <div className="ed-grid">
          <div className="ed-stage-3d" data-stage-slot="manifesto">
            <div className="ed-collage slot-fallback">
              <figure className="ed-card ed-card-one" data-parallax="24">
                <Image
                  src="/images/hero/iphone-15-pro-back-cutout.webp"
                  alt="Traseira do iPhone 15 Pro em Titânio Preto"
                  width={900}
                  height={1125}
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 900px) 72vw, 34vw"
                />
              </figure>

              <figure className="ed-card ed-card-two" data-parallax="-20">
                <Image
                  src="/images/hero/iphone-15-pro-profile-cutout.webp"
                  alt="Perfil em titânio escovado do iPhone 15 Pro"
                  width={900}
                  height={1125}
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 900px) 52vw, 24vw"
                />
              </figure>
            </div>
          </div>

          <div className="ed-note" data-reveal>
            <h2 className="ed-note-title">
              <span className="ed-note-line">Menos pressa.</span>
              <span className="ed-note-line">
                Mais <em>confiança.</em>
              </span>
            </h2>
            <p>
              Escolher um iPhone não precisa parecer uma compra impessoal. Na {brand.name}, cada atendimento respeita o
              seu ritmo — do primeiro Apple ao upgrade para a linha Pro ou ao cuidado técnico do seu aparelho.
            </p>
            <TransitionLink href="/sobre" className="text-link">
              Conhecer nossa história <ArrowRight />
            </TransitionLink>
          </div>
        </div>
      </div>
    </section>
  );
}

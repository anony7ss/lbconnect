import { brand } from "@/config/brand";
import { experiencePillars } from "@/data/experience";
import { pageMetadata } from "@/lib/metadata";
import { BrandLogo } from "@/components/chrome/brand-logo";
import { StoreLocation } from "@/components/home/store-location";
import { Showcase3DStage } from "@/components/three/showcase-3d-stage";
import { WaveDivider } from "@/components/ui/wave-divider";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowRight } from "@/components/ui/icons";

export const metadata = pageMetadata(
  "Sobre a LB CONNECT",
  "Conheça a história da LB CONNECT em Porto Alegre. Proporcionando conquistas desde 2019 com iPhones novos e seminovos, produtos Apple e atendimento exclusivo.",
  "/sobre",
);

export default function SobrePage() {
  return (
    <>
      <section className="page-hero sec-white" data-nav="dark" data-theme-color="#FFFFFF">
        <div className="container page-hero-split">
          <div className="page-hero-copy">
            <h1 className="page-title" data-split>
              Proporcionando conquistas <em>desde 2019.</em>
            </h1>
            <p className="page-hero-lead">
              Nascemos em Porto Alegre com um propósito direto: oferecer produtos Apple e iPhones novos e seminovos com
              procedência, transparência e um atendimento pessoal que respeita a importância de cada escolha.
            </p>
          </div>

          <div className="page-hero-stage">
            <Showcase3DStage
              model="duo"
              theme="light"
              showDuoToggle
              priority
              fallbackSrc="/images/hero/iphone-duo-cutout.webp"
              fallbackAlt="iPhone Duo dobrável em 3D interativo — LB CONNECT"
            />
          </div>
        </div>
      </section>

      <WaveDivider bg="#FFFFFF" fill="#EAECEF" dir="left" />

      <section className="sec sec-soft" data-nav="dark" data-theme-color="#EAECEF">
        <div className="container about-split">
          <div className="about-emblem-card" data-clip>
            <BrandLogo tone="dark" variant="vertical" />
            <div className="about-emblem-meta">
              <span>{brand.city}</span>
              <span>Desde {brand.foundedYear}</span>
            </div>
          </div>

          <div className="about-narrative" data-reveal>
            <h2 className="sec-title">
              Tecnologia de alto padrão com atendimento <em>próximo.</em>
            </h2>
            <p>
              Desde {brand.foundedYear}, a {brand.name} construiu sua reputação em Porto Alegre unindo curadoria
              rigorosa de iPhones novos e seminovos, comercialização de produtos Apple e assistência técnica em um só
              endereço.
            </p>
            <p>
              Mais do que entregar um aparelho, acompanhamos cada cliente com orientação honesta — sem pressa, sem
              jargões confusos e com a segurança de uma loja física estruturada na {brand.fullAddress}.
            </p>
            <div className="about-actions">
              <TransitionLink href="/catalogo" className="btn btn-dark">
                Explorar catálogo <ArrowRight className="icon icon-sm arrow-move" />
              </TransitionLink>
              <TransitionLink href="/assistencia" className="btn btn-ghost-dark">
                Assistência técnica
              </TransitionLink>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="pillars-page-grid about-pillars">
            {experiencePillars.map((pillar) => (
              <article key={pillar.number} className="pillar-page-card" data-reveal>
                <span className="pillar-page-num">{pillar.number}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <WaveDivider bg="#EAECEF" fill="#FFFFFF" dir="right" flip />

      <StoreLocation />

      <WaveDivider bg="#FFFFFF" fill="#0A0A0A" dir="left" />
    </>
  );
}

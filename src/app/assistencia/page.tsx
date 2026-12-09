import { brand } from "@/config/brand";
import { assistanceSteps } from "@/data/assistance";
import { pageMetadata } from "@/lib/metadata";
import { InquiryButton } from "@/components/ui/inquiry-button";
import { StoreLocation } from "@/components/home/store-location";
import { Showcase3DStage } from "@/components/three/showcase-3d-stage";
import { WaveDivider } from "@/components/ui/wave-divider";
import { ArrowUpRight, MapPin } from "@/components/ui/icons";

export const metadata = pageMetadata(
  "Assistência Técnica Apple",
  "Assistência técnica especializada em iPhones e produtos Apple em Porto Alegre — Avenida Assis Brasil, 3982. Diagnóstico claro e atendimento personalizado.",
  "/assistencia",
);

export default function AssistenciaPage() {
  return (
    <>
      <section className="page-hero sec-white" data-nav="dark" data-theme-color="#FFFFFF">
        <div className="container page-hero-split">
          <div className="page-hero-copy">
            <h1 className="page-title" data-split>
              Cuidado técnico com <em>precisão.</em>
            </h1>
            <p className="page-hero-lead">
              Atendimento dedicado para dispositivos Apple com avaliação clara, comunicação direta e acompanhamento em
              nossa estrutura na Avenida Assis Brasil, 3982.
            </p>
            <div className="page-hero-actions">
              <InquiryButton
                title="Solicitar assistência técnica"
                message={`Olá, ${brand.name}! Gostaria de solicitar informações e atendimento na assistência técnica para meu aparelho Apple.`}
                label="Solicitar atendimento pelo WhatsApp"
              />
              <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-dark">
                <MapPin className="icon icon-sm" /> Como chegar <ArrowUpRight className="icon icon-sm" />
              </a>
            </div>
          </div>

          <div className="page-hero-stage">
            <Showcase3DStage
              model="silver"
              theme="light"
              priority
              fallbackSrc="/images/hero/iphone-pro-silver-back-cutout.webp"
              fallbackAlt="iPhone Pro Prata em 3D interativo — Assistência Técnica LB CONNECT"
            />
          </div>
        </div>
      </section>

      <WaveDivider bg="#FFFFFF" fill="#EAECEF" dir="left" />

      <section className="sec sec-soft" data-nav="dark" data-theme-color="#EAECEF">
        <div className="container">
          <div className="sec-head">
            <h2 className="sec-title" data-split>
              Transparência em cada <em>etapa.</em>
            </h2>
          </div>

          <div className="pillars-page-grid">
            {assistanceSteps.map((step) => (
              <article key={step.index} className="pillar-page-card" data-reveal>
                <span className="pillar-page-num">{step.index}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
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

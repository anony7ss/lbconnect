import { brand } from "@/config/brand";
import { pageMetadata } from "@/lib/metadata";
import { WaveDivider } from "@/components/ui/wave-divider";

export const metadata = pageMetadata(
  "Termos de Uso e Créditos",
  `Termos de utilização, transparência comercial e licenças do site oficial da ${brand.name}.`,
  "/termos",
);

const SECTIONS = [
  {
    num: "01",
    title: "Natureza informativa do catálogo",
    body: `O catálogo publicado neste site apresenta linhas de aparelhos e referências para facilitar a sua consulta com a ${brand.name}. Valores, disponibilidade em estoque, condições de pagamento e detalhes específicos de cada unidade (nova ou seminova) são confirmados diretamente pela equipe no atendimento presencial ou via WhatsApp.`,
  },
  {
    num: "02",
    title: "Marcas registradas",
    body: `Apple, iPhone e demais nomes de produtos citados são marcas registradas de Apple Inc. A ${brand.name} atua como revendedora independente e assistência especializada em Porto Alegre desde ${brand.foundedYear}.`,
  },
  {
    num: "03",
    title: "Atendimento presencial",
    body: `Todas as negociações presenciais, avaliações técnicas e retiradas ocorrem na sede física localizada na ${brand.fullAddress}.`,
  },
  {
    num: "04",
    title: "Créditos e licenças de mídia",
    body: "As representações 3D interativas utilizam os modelos \"IPhone 15 Pro\" por Sketcher (Sketchfab) e \"iPhone Duo 3D Model\" por PikkmeStudios (Sketchfab), ambos sob licença Creative Commons Attribution 4.0 International (CC-BY-4.0), além de modelo 3D demonstrativo em acabamento Prata, otimizados para exibição na web. Tipografias servidas localmente sob licença SIL Open Font License (Chango e Bricolage Grotesque).",
  },
] as const;

export default function TermosPage() {
  return (
    <>
      <section className="page-hero sec-white" data-nav="dark" data-theme-color="#FFFFFF">
        <div className="container">
          <h1 className="page-title">
            Termos de <em>Uso.</em>
          </h1>
        </div>
      </section>

      <WaveDivider bg="#FFFFFF" fill="#EAECEF" dir="left" />

      <section className="sec sec-soft" data-nav="dark" data-theme-color="#EAECEF">
        <div className="container legal-grid">
          {SECTIONS.map((s) => (
            <article key={s.num} className="legal-item">
              <span className="legal-num">{s.num}</span>
              <h2>{s.title}</h2>
              <p>{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <WaveDivider bg="#EAECEF" fill="#0A0A0A" dir="right" />
    </>
  );
}

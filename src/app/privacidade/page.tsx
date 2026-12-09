import { brand } from "@/config/brand";
import { pageMetadata } from "@/lib/metadata";
import { WaveDivider } from "@/components/ui/wave-divider";

export const metadata = pageMetadata(
  "Política de Privacidade",
  `Como a ${brand.name} trata informações de navegação e solicitações de atendimento.`,
  "/privacidade",
);

const SECTIONS = [
  {
    num: "01",
    title: "Navegação e dados locais",
    body: "Este site é informativo e institucional. Não coletamos senhas, dados bancários nem exigimos cadastro para consultar o catálogo. Armazenamos localmente no seu navegador apenas a sua preferência opcional de redução de animações (chave localStorage lb:motion).",
  },
  {
    num: "02",
    title: "Atendimento via WhatsApp",
    body: "Ao optar por iniciar uma conversa pelo WhatsApp, o redirecionamento ocorre diretamente para o aplicativo oficial do WhatsApp, sujeito às políticas de privacidade da plataforma. Compartilhe apenas os dados necessários para o seu atendimento.",
  },
  {
    num: "03",
    title: "Mapa interativo sob demanda",
    body: "O mapa do Google Maps na seção de localização só é carregado quando você clica expressamente no botão \"Carregar mapa interativo\", evitando conexões de terceiros não solicitadas durante a navegação inicial.",
  },
  {
    num: "04",
    title: "Contato e sede",
    body: `Para dúvidas sobre privacidade ou atendimento presencial, procure a ${brand.name} em ${brand.fullAddress}.`,
  },
] as const;

export default function PrivacidadePage() {
  return (
    <>
      <section className="page-hero sec-white" data-nav="dark" data-theme-color="#FFFFFF">
        <div className="container">
          <h1 className="page-title">
            Política de <em>Privacidade.</em>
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

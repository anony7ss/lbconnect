import { brand } from "@/config/brand";
import { pageMetadata } from "@/lib/metadata";
import { LegalDocument, type LegalArticle } from "@/components/legal/legal-document";

export const metadata = pageMetadata(
  "Política de Privacidade (LGPD)",
  `Como a ${brand.name} protege sua privacidade e trata dados pessoais e registros técnicos em conformidade com a LGPD (Lei nº 13.709/2018) e o Marco Civil da Internet.`,
  "/privacidade",
);

const ARTICLES: LegalArticle[] = [
  {
    id: "art-1",
    number: "Art. 1º",
    shortLabel: "Art. 1º",
    title: "Compromisso com a privacidade e identificação do controlador",
    paragraphs: [
      `A ${brand.name}, sediada em ${brand.fullAddress} e atuante desde ${brand.foundedYear}, trata a privacidade dos visitantes com transparência e rigor técnico.`,
      "Esta Política de Privacidade descreve de forma clara quais informações são ou não coletadas durante a navegação neste site, em conformidade integral com a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018) e com o Marco Civil da Internet (Lei nº 12.965/2014).",
    ],
  },
  {
    id: "art-2",
    number: "Art. 2º",
    shortLabel: "Art. 2º",
    title: "Minimização de dados: o que coletamos e o que não coletamos",
    paragraphs: [
      "Este site foi projetado sob o princípio da minimização (art. 6º, III, da LGPD). Você pode consultar todo o catálogo, explorar os modelos 3D e verificar nossa localização sem criar conta, sem informar CPF e sem inserir dados bancários.",
    ],
    bullets: [
      "Não coletamos senhas, números de cartão de crédito, documentos pessoais ou dados sensíveis através deste site.",
      "Não executamos formulários ocultos de captura nem scripts de rastreamento publicitário entre sites.",
      "Registros técnicos mínimos de servidor: endereço IP, data/hora e dados básicos de requisição HTTP podem ser registrados pela infraestrutura de hospedagem exclusivamente para segurança, prevenção contra ataques e cumprimento do art. 15 do Marco Civil da Internet.",
      "Preferências locais no navegador: apenas suas escolhas de redução de animações (lb:motion) e preferências de cookies/mídia externa (lb:cookies) permanecem salvas no seu próprio dispositivo via localStorage.",
      "Dados enviados voluntariamente por você ao iniciar atendimento pelo WhatsApp ou presencialmente na loja.",
    ],
  },
  {
    id: "art-3",
    number: "Art. 3º",
    shortLabel: "Art. 3º",
    title: "Finalidades e bases legais de tratamento (Art. 7º da LGPD)",
    paragraphs: [
      "Quando qualquer tratamento mínimo de dados ocorrer em decorrência do acesso ao site ou do contato iniciado por você, ele estará fundamentado nas seguintes hipóteses legais da LGPD:",
    ],
    bullets: [
      "Execução de procedimentos preliminares ou contrato a pedido do titular (art. 7º, V): responder dúvidas, cotações, consultas de aparelhos e pedidos de assistência técnica iniciados por você.",
      "Cumprimento de obrigação legal ou regulatória (art. 7º, II): guarda de registros técnicos de acesso prevista no Marco Civil da Internet e obrigações fiscais quando houver operação comercial presencial.",
      "Legítimo interesse (art. 7º, IX): proteção contra fraudes, abusos, ataques automatizados e garantia de estabilidade técnica da aplicação.",
      "Consentimento do titular (art. 7º, I): carregamento opcional de recursos incorporados de terceiros, como o mapa interativo do Google Maps acionado sob clique.",
    ],
  },
  {
    id: "art-4",
    number: "Art. 4º",
    shortLabel: "Art. 4º",
    title: "Armazenamento local e Política de Cookies",
    paragraphs: [
      "Não utilizamos cookies de publicidade comportamental nem comercializamos perfis de navegação. Todas as tipografias do site são hospedadas localmente, evitando conexões desnecessárias com servidores externos de fontes.",
      "Para consultar a lista completa de chaves locais utilizadas e ajustar ou limpar suas preferências a qualquer momento, acesse nossa Política de Cookies em /cookies.",
    ],
  },
  {
    id: "art-5",
    number: "Art. 5º",
    shortLabel: "Art. 5º",
    title: "Compartilhamento e serviços de terceiros sob demanda",
    paragraphs: [
      `A ${brand.name} jamais vende, aluga ou negocia dados pessoais de visitantes ou clientes. Conexões com serviços externos ocorrem somente nas hipóteses estritamente necessárias:`,
    ],
    bullets: [
      "WhatsApp (Meta Platforms): ao clicar nos botões de consulta, você é redirecionado voluntariamente para o aplicativo oficial do WhatsApp, cuja comunicação segue a política de privacidade da plataforma.",
      'Google Maps (Google LLC): o mapa na seção de localização permanece bloqueado por padrão e só estabelece conexão com o Google após o clique expresso em "Carregar mapa interativo" ou autorização nas preferências de cookies.',
      "Google Avaliações e redes sociais oficiais: acessadas apenas mediante clique voluntário nos links externos.",
      "Provedor de hospedagem e infraestrutura de rede: exclusivamente para entrega segura das páginas via HTTPS e proteção contra tráfego malicioso.",
    ],
  },
  {
    id: "art-6",
    number: "Art. 6º",
    shortLabel: "Art. 6º",
    title: "Seus direitos como titular de dados (Art. 18 da LGPD)",
    paragraphs: [
      "Nos termos do art. 18 da Lei nº 13.709/2018 (LGPD), você pode solicitar a qualquer momento, de forma gratuita e facilitada:",
    ],
    bullets: [
      "Confirmação da existência de tratamento e acesso aos eventuais dados pessoais mantidos pela loja.",
      "Correção de dados incompletos, inexatos ou desatualizados.",
      "Anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei.",
      "Portabilidade dos dados a outro fornecedor de serviço ou produto, quando aplicável e observados os segredos comercial e industrial.",
      "Eliminação dos dados pessoais tratados com base no consentimento, salvo hipóteses legais de conservação.",
      "Informação sobre entidades públicas ou privadas com as quais eventualmente tenha havido uso compartilhado de dados.",
      "Revogação do consentimento a qualquer momento, inclusive diretamente na página /cookies para preferências do navegador.",
    ],
  },
  {
    id: "art-7",
    number: "Art. 7º",
    shortLabel: "Art. 7º",
    title: "Retenção e descarte seguro de informações",
    paragraphs: [
      "As preferências salvas localmente no navegador permanecem exclusivamente no dispositivo do usuário e podem ser apagadas instantaneamente pelo painel em /cookies ou pelas configurações do navegador.",
      "Eventuais informações fornecidas durante atendimentos presenciais ou por canais diretos da loja são mantidas apenas pelo tempo necessário para cumprir a finalidade do atendimento, obrigações fiscais, garantias legais e exercício regular de direitos em processos administrativos ou judiciais.",
    ],
  },
  {
    id: "art-8",
    number: "Art. 8º",
    shortLabel: "Art. 8º",
    title: "Medidas técnicas e administrativas de segurança",
    paragraphs: [
      "Adotamos práticas modernas de proteção para reduzir riscos de acesso indevido, alteração ou vazamento de informações, incluindo transmissão criptografada via HTTPS/TLS, cabeçalhos HTTP de segurança, hospedagem local de ativos estáticos e bloqueio preventivo de iframes externos até o consentimento do usuário.",
      "Embora nenhum ambiente conectado à internet seja absolutamente imune a incidentes externos, em caso de qualquer ocorrência de segurança relevante que possa acarretar risco ou dano aos titulares, adotaremos as providências cabíveis previstas no art. 48 da LGPD.",
    ],
  },
  {
    id: "art-9",
    number: "Art. 9º",
    shortLabel: "Art. 9º",
    title: "Privacidade de crianças e adolescentes",
    paragraphs: [
      "Este site não é direcionado à coleta de dados de crianças ou adolescentes menores de 18 anos. Caso identifique que um menor encaminhou dados pessoais sem supervisão ou autorização de pais ou responsáveis legais, solicitamos contato imediato para pronta exclusão.",
    ],
  },
  {
    id: "art-10",
    number: "Art. 10",
    shortLabel: "Art. 10",
    title: "Canal de atendimento ao titular, ANPD e atualizações",
    paragraphs: [
      `Para exercer qualquer direito previsto na LGPD, esclarecer dúvidas sobre esta Política ou solicitar informações sobre dados fornecidos em atendimentos, procure a ${brand.name} presencialmente em ${brand.fullAddress}${brand.email ? ` ou pelo e-mail oficial ${brand.email}` : ""} ou pelos canais oficiais divulgados no site.`,
      "O titular também preserva o direito de peticionar perante a Autoridade Nacional de Proteção de Dados (ANPD) nos termos da legislação vigente. Esta Política pode ser atualizada periodicamente para refletir aprimoramentos legais ou técnicos, passando a valer a partir de sua publicação nesta página.",
    ],
  },
];

export default function PrivacidadePage() {
  return (
    <LegalDocument
      activeDoc="privacidade"
      titlePrefix="Política de"
      titleHighlight="Privacidade."
      lead={`Transparência total sobre como a ${brand.name} protege sua privacidade, minimiza a coleta de dados e assegura todos os direitos garantidos pela LGPD.`}
      legalBasis="LGPD (Lei 13.709/2018) · Marco Civil da Internet (Lei 12.965/2014)"
      updatedLabel="Versão vigente · Atualizada"
      articles={ARTICLES}
    />
  );
}

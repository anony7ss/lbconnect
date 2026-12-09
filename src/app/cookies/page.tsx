import { brand } from "@/config/brand";
import { pageMetadata } from "@/lib/metadata";
import { LegalDocument, type LegalArticle } from "@/components/legal/legal-document";
import { CookiePreferencesPanel } from "@/components/legal/cookie-preferences-panel";

export const metadata = pageMetadata(
  "Política de Cookies",
  `Entenda com transparência quais tecnologias de armazenamento local e cookies são utilizadas no site da ${brand.name} e gerencie suas preferências.`,
  "/cookies",
);

const ARTICLES: LegalArticle[] = [
  {
    id: "art-1",
    number: "Art. 1º",
    shortLabel: "Art. 1º",
    title: "O que são cookies e armazenamento local (localStorage)",
    paragraphs: [
      "Cookies são pequenos arquivos de texto gravados pelo navegador quando você visita um site, normalmente usados para lembrar preferências ou manter sessões. De forma semelhante, o armazenamento local (localStorage) guarda configurações simples exclusivamente dentro do seu próprio navegador, sem ser enviado automaticamente em cada requisição ao servidor.",
      "Esta Política explica de maneira clara e auditável como essas tecnologias funcionam no site da LB CONNECT, seguindo a LGPD (Lei nº 13.709/2018) e o Guia Orientativo sobre Cookies da Autoridade Nacional de Proteção de Dados (ANPD).",
    ],
  },
  {
    id: "art-2",
    number: "Art. 2º",
    shortLabel: "Art. 2º",
    title: "Arquitetura limpa e privacidade por padrão",
    paragraphs: [
      `Diferente de portais convencionais repletos de rastreadores invisíveis, o site da ${brand.name} opera sob arquitetura limpa e respeitosa à sua privacidade:`,
    ],
    bullets: [
      "Zero cookies de publicidade, remarketing ou perfilamento comercial.",
      "Zero scripts de terceiros carregados ocultamente no primeiro acesso (inclusive tipografias servidas 100% localmente).",
      "Nenhum dado pessoal identificável (nome, telefone, CPF ou e-mail) é gravado em cookies ou localStorage.",
    ],
  },
  {
    id: "art-3",
    number: "Art. 3º",
    shortLabel: "Art. 3º",
    title: "Inventário transparente das chaves utilizadas",
    paragraphs: [
      "Abaixo estão listados todos os mecanismos de armazenamento efetivamente presentes nesta aplicação, com sua finalidade exata e duração:",
    ],
    bullets: [
      "lb:motion (localStorage · Essencial/Funcional): guarda a sua escolha manual no botão de acessibilidade do rodapé para reduzir ou manter animações e 3D. Permanece apenas no navegador até você alterar ou limpar.",
      "lb:cookies (localStorage · Essencial/Funcional): registra a sua preferência definida na Central de Preferências desta página (inclusive se autoriza mídia externa sob demanda). Permanece apenas no navegador até você alterar ou limpar.",
      "Google Maps incorporado (Cookies de terceiros · Opcional sob demanda): não é carregado automaticamente. Somente quando você clica no botão \"Carregar mapa interativo\" na seção de localização é que o iframe do Google Maps é exibido, podendo utilizar cookies regidos pela Política de Privacidade do Google LLC.",
    ],
  },
  {
    id: "art-4",
    number: "Art. 4º",
    shortLabel: "Art. 4º",
    title: "Recursos e redirecionamentos externos",
    paragraphs: [
      "Quando você clica em links que levam para fora do site — como atendimento pelo WhatsApp, página de avaliações no Google, rota no Google Maps ou perfil oficial no Instagram —, passa a navegar em domínios operados por terceiros, sujeitos às respectivas políticas de cookies e privacidade dessas empresas.",
    ],
  },
  {
    id: "art-5",
    number: "Art. 5º",
    shortLabel: "Art. 5º",
    title: "Como gerenciar, alterar ou revogar suas preferências",
    paragraphs: [
      "Você tem controle total sobre os dados armazenados localmente no seu dispositivo e pode exercer esse controle de duas formas simples:",
    ],
    bullets: [
      "Diretamente na Central de Preferências no topo desta página (/cookies), incluindo o botão \"Limpar dados locais do site\" para apagar imediatamente lb:cookies e lb:motion.",
      "Pelas configurações de privacidade e limpeza de dados do seu navegador (Google Chrome, Apple Safari, Mozilla Firefox, Microsoft Edge ou equivalentes em dispositivos móveis).",
    ],
  },
  {
    id: "art-6",
    number: "Art. 6º",
    shortLabel: "Art. 6º",
    title: "Impacto ao bloquear cookies opcionais",
    paragraphs: [
      "Manter apenas os recursos essenciais ativos ou limpar os dados locais não impede a navegação completa no site: a página inicial, o catálogo de iPhones, os filtros, os visualizadores 3D interativos e os botões de contato continuam funcionando normalmente.",
      "A única diferença ao manter mídia externa desativada é que o mapa incorporado do Google Maps aguardará o seu clique expresso antes de carregar.",
    ],
  },
  {
    id: "art-7",
    number: "Art. 7º",
    shortLabel: "Art. 7º",
    title: "Atualizações e contato sobre cookies",
    paragraphs: [
      "Caso novas integrações ou tecnologias de medição sejam incorporadas futuramente ao site, esta Política e a Central de Preferências serão atualizadas previamente com total transparência.",
      `Para esclarecimentos adicionais sobre cookies e privacidade, consulte também nossa Política de Privacidade (/privacidade) ou procure a equipe da ${brand.name} em ${brand.fullAddress}.`,
    ],
  },
];

export default function CookiesPage() {
  return (
    <LegalDocument
      activeDoc="cookies"
      titlePrefix="Política de"
      titleHighlight="Cookies."
      lead={`Inventário completo e transparente de cookies e armazenamento local usados pela ${brand.name}, com painel direto para ajustar ou limpar suas preferências.`}
      legalBasis="LGPD (Lei 13.709/2018) · Guia Orientativo de Cookies da ANPD"
      updatedLabel="Versão vigente · Atualizada"
      articles={ARTICLES}
      beforeArticles={<CookiePreferencesPanel />}
    />
  );
}

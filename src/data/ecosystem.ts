import type { EcosystemBlock } from "@/types/catalog";

/**
 * Categorias confirmadas do Universo Apple comercializadas pela LB CONNECT.
 * Regra de integridade: ative apenas categorias realmente ofertadas pela loja.
 */
export const ecosystemBlocks: EcosystemBlock[] = [
  {
    id: "iphones-novos",
    index: "01",
    title: "iPhones Novos",
    subtitle: "Linha atual & versões Pro",
    description:
      "Aparelhos novos com orientação personalizada na escolha de capacidade, acabamento e migração dos seus dados.",
    href: "/catalogo?condicao=novo",
    ctaLabel: "Explorar novos",
    confirmed: true,
  },
  {
    id: "iphones-seminovos",
    index: "02",
    title: "iPhones Seminovos",
    subtitle: "Seleção & procedência",
    description:
      "Seminovos escolhidos individualmente, revisados e apresentados com transparência total antes da decisão.",
    href: "/catalogo?condicao=seminovo",
    ctaLabel: "Explorar seminovos",
    confirmed: true,
  },
  {
    id: "produtos-apple",
    index: "03",
    title: "Produtos Apple",
    subtitle: "Ecossistema sob consulta",
    description:
      "Comercialização de produtos do ecossistema Apple sob consulta direta com nossa equipe em Porto Alegre.",
    href: "/sobre#localizacao",
    ctaLabel: "Consultar disponibilidade",
    confirmed: true,
  },
  {
    id: "assistencia-apple",
    index: "04",
    title: "Assistência Técnica",
    subtitle: "Manutenção especializada",
    description:
      "Atendimento técnico voltado a dispositivos Apple, com avaliação clara e acompanhamento próximo do início à entrega.",
    href: "/assistencia",
    ctaLabel: "Conhecer a assistência",
    confirmed: true,
  },
];

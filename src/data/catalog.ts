import { catalogItemSchema, type CatalogItem } from "@/types/catalog";

/**
 * Catálogo estruturado da LB CONNECT (100% separado da interface).
 *
 * REGRA DE INTEGRIDADE COMERCIAL:
 * - Preços (`priceCents`) e disponibilidade (`availability`) só devem ser preenchidos
 *   com valores oficiais confirmados pela loja. Quando omitidos (`undefined`), a interface
 *   exibe automaticamente "Valor sob consulta" / "Consultar disponibilidade".
 * - Atualize, adicione ou remova itens apenas neste arquivo — a Home, /catalogo,
 *   /catalogo/[slug] e o sitemap se adaptam automaticamente.
 */
const rawCatalog: CatalogItem[] = [
  {
    slug: "iphone-15-pro-novo",
    name: "iPhone 15 Pro",
    family: "Linha 15 Pro",
    category: "iphone",
    condition: "novo",
    featured: true,
    storageOptions: ["128 GB", "256 GB", "512 GB", "1 TB"],
    colors: [
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#2B2D31",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
        ],
      },
      {
        id: "titanio-natural",
        name: "Titânio Natural",
        hex: "#A8A39D",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
        ],
      },
      {
        id: "titanio-azul",
        name: "Titânio Azul",
        hex: "#2F3A4C",
        images: [
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
      {
        id: "titanio-branco",
        name: "Titânio Branco",
        hex: "#E6E4DF",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Aparelho novo, lacrado. Consulte cores e capacidades disponíveis em estoque ou sob encomenda.",
    highlights: [
      "Estrutura em titânio aeroespacial",
      "Tela Super Retina XDR 6,1\" com ProMotion",
      "Chip A17 Pro · Sistema de câmera Pro 48 MP",
      "Conector USB-C com transferência rápida",
    ],
    description:
      "Design em titânio escovado, botão de Ação personalizável e sistema de câmeras Pro de 48 MP. Atendimento consultivo da LB CONNECT para escolher a capacidade ideal para a sua rotina.",
  },
  {
    slug: "iphone-15-pro-seminovo",
    name: "iPhone 15 Pro",
    family: "Linha 15 Pro",
    category: "iphone",
    condition: "seminovo",
    featured: true,
    storageOptions: ["128 GB", "256 GB", "512 GB"],
    colors: [
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#2B2D31",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
        ],
      },
      {
        id: "titanio-natural",
        name: "Titânio Natural",
        hex: "#A8A39D",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
      {
        id: "titanio-azul",
        name: "Titânio Azul",
        hex: "#2F3A4C",
        images: [
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Seminovo selecionado pela curadoria LB CONNECT. Consulte unidades revisadas disponíveis na loja.",
    highlights: [
      "Curadoria individual de conservação e funcionamento",
      "Estrutura em titânio · Chip A17 Pro",
      "Tela Super Retina XDR 6,1\" ProMotion",
      "Atendimento presencial na Av. Assis Brasil, 3982",
    ],
    description:
      "Todo o desempenho da linha Pro em unidades seminovas escolhidas sob critério técnico rigoroso. Consulte nossa equipe para verificar fotos reais, capacidade e condições atuais.",
  },
  {
    slug: "iphone-15-pro-max-novo",
    name: "iPhone 15 Pro Max",
    family: "Linha 15 Pro",
    category: "iphone",
    condition: "novo",
    featured: true,
    storageOptions: ["256 GB", "512 GB", "1 TB"],
    colors: [
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#2B2D31",
        images: [
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
        ],
      },
      {
        id: "titanio-natural",
        name: "Titânio Natural",
        hex: "#A8A39D",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
      {
        id: "titanio-azul",
        name: "Titânio Azul",
        hex: "#2F3A4C",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
        ],
      },
      {
        id: "titanio-branco",
        name: "Titânio Branco",
        hex: "#E6E4DF",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Aparelho novo, lacrado. Consulte cores e capacidades disponíveis com a equipe LB CONNECT.",
    highlights: [
      "Tela Super Retina XDR 6,7\" com ProMotion",
      "Teleobjetiva tetraprisma com zoom óptico 5x",
      "Titânio aeroespacial · Chip A17 Pro",
      "Maior autonomia da geração 15",
    ],
    description:
      "Tela ampla de 6,7 polegadas, zoom óptico de 5x e leveza do titânio. Consulte nossa equipe em Porto Alegre para disponibilidade atualizada e orientação personalizada.",
  },
  {
    slug: "iphone-15-pro-max-seminovo",
    name: "iPhone 15 Pro Max",
    family: "Linha 15 Pro",
    category: "iphone",
    condition: "seminovo",
    featured: true,
    storageOptions: ["256 GB", "512 GB"],
    colors: [
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#2B2D31",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
        ],
      },
      {
        id: "titanio-natural",
        name: "Titânio Natural",
        hex: "#A8A39D",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Seminovo selecionado pela curadoria LB CONNECT. Consulte unidades disponíveis na loja física.",
    highlights: [
      "Tela 6,7\" Super Retina XDR ProMotion",
      "Zoom óptico 5x · Sistema de câmera Pro",
      "Verificação completa de procedência e funcionamento",
      "Atendimento exclusivo em Porto Alegre",
    ],
    description:
      "A versão máxima da geração em titânio, selecionada pela curadoria técnica da LB CONNECT para unir procedência, tela ampla e atendimento transparente.",
  },
  {
    slug: "iphone-15-novo",
    name: "iPhone 15",
    family: "Linha 15",
    category: "iphone",
    condition: "novo",
    featured: false,
    storageOptions: ["128 GB", "256 GB", "512 GB"],
    colors: [
      {
        id: "preto",
        name: "Preto",
        hex: "#242629",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
      {
        id: "azul",
        name: "Azul",
        hex: "#C8D6E5",
        images: [
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Aparelho novo, lacrado. Consulte cores e capacidades com nossa equipe.",
    highlights: [
      "Dynamic Island · Tela Super Retina XDR 6,1\"",
      "Câmera grande-angular de 48 MP",
      "Vidro traseiro colorido por infusão · Alumínio",
      "Conector USB-C",
    ],
    description:
      "Equilíbrio entre leveza, Dynamic Island e câmera principal de 48 MP. Consulte nossa equipe para verificar disponibilidade e receber orientação direta.",
  },
  {
    slug: "iphone-15-seminovo",
    name: "iPhone 15",
    family: "Linha 15",
    category: "iphone",
    condition: "seminovo",
    featured: false,
    storageOptions: ["128 GB", "256 GB"],
    colors: [
      {
        id: "preto",
        name: "Preto",
        hex: "#242629",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Seminovo selecionado sob consulta com a equipe LB CONNECT.",
    highlights: [
      "Dynamic Island · Câmera 48 MP",
      "Conector USB-C · Design em alumínio",
      "Procedência verificada desde 2019",
      "Atendimento personalizado presencial ou online",
    ],
    description:
      "Unidades seminovas selecionadas pela LB CONNECT com transparência total. Consulte opções de cor e armazenamento disponíveis hoje.",
  },
];

export const catalog: CatalogItem[] = rawCatalog.map((item) => catalogItemSchema.parse(item));

import { catalogItemSchema, type CatalogItem } from "@/types/catalog";

/**
 * Catálogo estruturado da LB CONNECT (100% separado da interface).
 *
 * REGRA DE INTEGRIDADE COMERCIAL:
 * - Preços (`priceCents`) e disponibilidade (`availability`) só devem ser preenchidos
 *   com valores oficiais confirmados pela loja. Quando omitidos (`undefined`), a interface
 *   exibe automaticamente "Valor sob consulta" / "Consultar disponibilidade".
 * - Cada aparelho usa seu modelo 3D real com cores oficiais calibradas em iluminação neutra.
 */
const rawCatalog: CatalogItem[] = [
  {
    slug: "iphone-17-pro",
    name: "iPhone 17 Pro",
    family: "Linha 17 Pro",
    category: "iphone",
    condition: "novo",
    model3d: "iphone-17-pro",
    featured: true,
    storageOptions: ["256 GB", "512 GB", "1 TB"],
    colors: [
      {
        id: "prateado",
        name: "Prateado",
        hex: "#E5E5E3",
        images: [
          "/images/hero/iphone-pro-silver-back-cutout.webp",
          "/images/hero/iphone-pro-silver-profile-cutout.webp",
        ],
      },
      {
        id: "laranja-cosmico",
        name: "Laranja-cósmico",
        hex: "#DC6A30",
        images: [
          "/images/hero/iphone-pro-silver-back-cutout.webp",
          "/images/hero/iphone-pro-silver-profile-cutout.webp",
        ],
      },
      {
        id: "azul-intenso",
        name: "Azul-intenso",
        hex: "#243754",
        images: [
          "/images/hero/iphone-pro-silver-profile-cutout.webp",
          "/images/hero/iphone-pro-silver-back-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Aparelho novo, lacrado. Consulte cores e capacidades disponíveis em estoque ou sob encomenda.",
    highlights: [
      "Estrutura unibody em alumínio forjado com plateau traseiro Pro",
      "Sistema de câmeras Pro Fusion 48 MP em todas as lentes",
      "Tela Super Retina XDR com ProMotion 120 Hz",
      "Cores oficiais Apple: Prateado, Laranja-cósmico e Azul-intenso",
    ],
    description:
      "A geração mais avançada da linha Pro com plateau de câmeras redesenhado e acabamentos oficiais Prateado, Laranja-cósmico e Azul-intenso. Atendimento consultivo na LB CONNECT em Porto Alegre.",
  },
  {
    slug: "iphone-17-pro-max",
    name: "iPhone 17 Pro Max",
    family: "Linha 17 Pro",
    category: "iphone",
    condition: "novo",
    model3d: "iphone-17-pro",
    featured: true,
    storageOptions: ["256 GB", "512 GB", "1 TB", "2 TB"],
    colors: [
      {
        id: "laranja-cosmico",
        name: "Laranja-cósmico",
        hex: "#DC6A30",
        images: [
          "/images/hero/iphone-pro-silver-profile-cutout.webp",
          "/images/hero/iphone-pro-silver-back-cutout.webp",
        ],
      },
      {
        id: "prateado",
        name: "Prateado",
        hex: "#E5E5E3",
        images: [
          "/images/hero/iphone-pro-silver-back-cutout.webp",
          "/images/hero/iphone-pro-silver-profile-cutout.webp",
        ],
      },
      {
        id: "azul-intenso",
        name: "Azul-intenso",
        hex: "#243754",
        images: [
          "/images/hero/iphone-pro-silver-back-cutout.webp",
          "/images/hero/iphone-pro-silver-profile-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Aparelho novo, lacrado. Consulte prazos, cores e capacidades disponíveis com nossa equipe.",
    highlights: [
      "Tela ampla de 6,9\" Super Retina XDR ProMotion",
      "Plateau traseiro Pro com teleobjetiva de longo alcance",
      "Maior autonomia de bateria da linha Pro",
      "Atendimento exclusivo e migração assistida na loja",
    ],
    description:
      "O máximo em tela, câmeras e autonomia da geração 17 Pro. Explore todas as cores oficiais em 3D e consulte disponibilidade atualizada diretamente com a equipe da LB CONNECT.",
  },
  {
    slug: "iphone-15-pro-novo",
    name: "iPhone 15 Pro",
    family: "Linha 15 Pro",
    category: "iphone",
    condition: "novo",
    model3d: "iphone-15-pro",
    featured: true,
    storageOptions: ["128 GB", "256 GB", "512 GB", "1 TB"],
    colors: [
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#1F1F21",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
        ],
      },
      {
        id: "titanio-natural",
        name: "Titânio Natural",
        hex: "#B8B3AA",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
        ],
      },
      {
        id: "titanio-azul",
        name: "Titânio Azul",
        hex: "#2D3B50",
        images: [
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
      {
        id: "titanio-branco",
        name: "Titânio Branco",
        hex: "#EEECE7",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Aparelho novo, lacrado. Consulte cores e capacidades disponíveis em estoque ou sob encomenda.",
    highlights: [
      "Estrutura em titânio aeroespacial escovado",
      "Tela Super Retina XDR 6,1\" com ProMotion",
      "Chip A17 Pro · Sistema de câmera Pro 48 MP",
      "Conector USB-C com transferência rápida",
    ],
    description:
      "Design em titânio escovado, botão de Ação personalizável e sistema de câmeras Pro de 48 MP. Atendimento consultivo da LB CONNECT para escolher o acabamento e a capacidade ideais.",
  },
  {
    slug: "iphone-15-pro-seminovo",
    name: "iPhone 15 Pro",
    family: "Linha 15 Pro",
    category: "iphone",
    condition: "seminovo",
    model3d: "iphone-15-pro",
    featured: false,
    storageOptions: ["128 GB", "256 GB", "512 GB"],
    colors: [
      {
        id: "titanio-natural",
        name: "Titânio Natural",
        hex: "#B8B3AA",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#1F1F21",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
        ],
      },
      {
        id: "titanio-azul",
        name: "Titânio Azul",
        hex: "#2D3B50",
        images: [
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
      {
        id: "titanio-branco",
        name: "Titânio Branco",
        hex: "#EEECE7",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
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
      "Todo o desempenho da linha Pro em unidades seminovas escolhidas sob critério técnico rigoroso. Consulte nossa equipe para verificar fotos reais, saúde de bateria e disponibilidade.",
  },
  {
    slug: "iphone-15-pro-max-seminovo",
    name: "iPhone 15 Pro Max",
    family: "Linha 15 Pro",
    category: "iphone",
    condition: "seminovo",
    model3d: "iphone-15-pro",
    featured: false,
    storageOptions: ["256 GB", "512 GB"],
    colors: [
      {
        id: "titanio-azul",
        name: "Titânio Azul",
        hex: "#2D3B50",
        images: [
          "/images/catalog/iphone-15-pro-profile-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#1F1F21",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
        ],
      },
      {
        id: "titanio-natural",
        name: "Titânio Natural",
        hex: "#B8B3AA",
        images: [
          "/images/catalog/iphone-15-pro-front-cutout.webp",
          "/images/catalog/iphone-15-pro-back-cutout.webp",
        ],
      },
      {
        id: "titanio-branco",
        name: "Titânio Branco",
        hex: "#EEECE7",
        images: [
          "/images/catalog/iphone-15-pro-back-cutout.webp",
          "/images/catalog/iphone-15-pro-front-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Seminovo selecionado pela curadoria LB CONNECT. Consulte unidades disponíveis na loja física.",
    highlights: [
      "Tela 6,7\" Super Retina XDR ProMotion",
      "Teleobjetiva tetraprisma com zoom óptico 5x",
      "Verificação completa de procedência e funcionamento",
      "Atendimento exclusivo em Porto Alegre",
    ],
    description:
      "A versão máxima em titânio com zoom óptico de 5x, selecionada pela curadoria técnica da LB CONNECT para unir procedência, tela ampla e atendimento transparente.",
  },
  {
    slug: "iphone-duo",
    name: "iPhone Duo",
    family: "Linha Duo",
    category: "iphone",
    condition: "novo",
    model3d: "iphone-duo",
    featured: true,
    storageOptions: ["256 GB", "512 GB", "1 TB"],
    colors: [
      {
        id: "prateado",
        name: "Prateado",
        hex: "#E6E5E0",
        images: [
          "/images/hero/iphone-duo-cutout.webp",
          "/images/hero/iphone-duo-open-cutout.webp",
        ],
      },
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#1F1F21",
        images: [
          "/images/hero/iphone-duo-cutout.webp",
          "/images/hero/iphone-duo-open-cutout.webp",
        ],
      },
      {
        id: "titanio-natural",
        name: "Titânio Natural",
        hex: "#B8B3AA",
        images: [
          "/images/hero/iphone-duo-open-cutout.webp",
          "/images/hero/iphone-duo-cutout.webp",
        ],
      },
      {
        id: "azul-intenso",
        name: "Azul-intenso",
        hex: "#243754",
        images: [
          "/images/hero/iphone-duo-cutout.webp",
          "/images/hero/iphone-duo-open-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Modelo dobrável interativo em 3D. Fale com nossa equipe para novidades e encomendas especiais.",
    highlights: [
      "Visualizador 3D com dobra interativa (Meia dobra e Tela aberta)",
      "Acabamentos metálicos calibrados em tempo real",
      "Consultoria especializada para linha Apple sob encomenda",
      "Atendimento direto em Porto Alegre e via WhatsApp",
    ],
    description:
      "Explore o conceito dobrável iPhone Duo em 360° alternando entre meia dobra e tela totalmente aberta, com troca de acabamentos ao vivo no visualizador 3D da LB CONNECT.",
  },
];

export const catalog: CatalogItem[] = rawCatalog.map((item) => catalogItemSchema.parse(item));

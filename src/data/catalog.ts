import { catalogItemSchema, type CatalogItem } from "@/types/catalog";

/**
 * Catálogo estruturado da LB CONNECT (100% separado da interface).
 *
 * REGRA DE INTEGRIDADE COMERCIAL:
 * - Preços (`priceCents`) e disponibilidade (`availability`) só devem ser preenchidos
 *   com valores oficiais confirmados pela loja. Quando omitidos (`undefined`), a interface
 *   exibe automaticamente "Valor sob consulta" / "Disponibilidade sob consulta".
 * - Cada aparelho utiliza seu modelo 3D real dedicado com acabamentos oficiais calibrados
 *   sob iluminação de estúdio neutra (sem duplicações).
 */
const rawCatalog: CatalogItem[] = [
  {
    slug: "iphone-18-pro-max",
    name: "iPhone 18 Pro Max",
    family: "18 Pro",
    category: "iphone",
    condition: "novo",
    model3d: "iphone-18-pro-max",
    featured: true,
    storageOptions: ["256 GB", "512 GB", "1 TB", "2 TB"],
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
        id: "borgonha",
        name: "Borgonha",
        hex: "#611B29",
        images: [
          "/images/hero/iphone-pro-silver-back-cutout.webp",
          "/images/hero/iphone-pro-silver-profile-cutout.webp",
        ],
      },
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#1F1F21",
        images: [
          "/images/hero/iphone-pro-silver-profile-cutout.webp",
          "/images/hero/iphone-pro-silver-back-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Consulte disponibilidade, prazos de encomenda, cores e capacidades diretamente com nossa equipe.",
    highlights: [
      "Visualizador 3D 360° com troca ao vivo entre Prateado, Borgonha e Titânio Preto",
      "Chassi Pro Max de tela ampla com plateau de câmeras redesenhado",
      "Atendimento consultivo e encomenda assistida na LB CONNECT",
      "Retirada presencial em Porto Alegre ou envio combinado via WhatsApp",
    ],
    description:
      "Explore o iPhone 18 Pro Max em 360° nos acabamentos Prateado, Borgonha e Titânio Preto. Fale diretamente com a equipe da LB CONNECT para consultar disponibilidade e condições atualizadas.",
  },
  {
    slug: "iphone-17-pro",
    name: "iPhone 17 Pro",
    family: "17 Pro",
    category: "iphone",
    condition: "novo",
    model3d: "iphone-17-pro",
    featured: true,
    storageOptions: ["256 GB", "512 GB", "1 TB"],
    colors: [
      {
        id: "laranja-cosmico",
        name: "Laranja-cósmico",
        hex: "#D6642B",
        images: [
          "/images/catalog/iphone-17-pro-back-cutout.webp",
          "/images/catalog/iphone-17-pro-front-cutout.webp",
        ],
      },
      {
        id: "prateado",
        name: "Prateado",
        hex: "#E5E5E3",
        images: [
          "/images/catalog/iphone-17-pro-back-cutout.webp",
          "/images/catalog/iphone-17-pro-front-cutout.webp",
        ],
      },
      {
        id: "azul-intenso",
        name: "Azul-intenso",
        hex: "#243754",
        images: [
          "/images/catalog/iphone-17-pro-front-cutout.webp",
          "/images/catalog/iphone-17-pro-back-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Aparelho novo, lacrado. Consulte cores e capacidades disponíveis em estoque ou sob encomenda.",
    highlights: [
      "Unibody em alumínio forjado com plateau traseiro Pro e vidro fosco",
      "Sistema de câmeras Pro Fusion 48 MP em todas as lentes",
      "Tela Super Retina XDR com ProMotion 120 Hz",
      "Acabamentos oficiais: Laranja-cósmico, Prateado e Azul-intenso",
    ],
    description:
      "Design unibody em alumínio forjado, plateau de câmeras horizontal e acabamento em Laranja-cósmico, Prateado ou Azul-intenso. Atendimento consultivo na LB CONNECT em Porto Alegre.",
  },
  {
    slug: "iphone-16-pro-max",
    name: "iPhone 16 Pro Max",
    family: "16 Pro",
    category: "iphone",
    condition: "novo",
    model3d: "iphone-16-pro-max",
    featured: true,
    storageOptions: ["256 GB", "512 GB", "1 TB"],
    colors: [
      {
        id: "titanio-deserto",
        name: "Titânio-Deserto",
        hex: "#D8C6B0",
        images: [
          "/images/catalog/iphone-16-pro-max-back-cutout.webp",
          "/images/catalog/iphone-16-pro-max-front-cutout.webp",
        ],
      },
      {
        id: "titanio-preto",
        name: "Titânio Preto",
        hex: "#1F1F21",
        images: [
          "/images/catalog/iphone-16-pro-max-back-cutout.webp",
          "/images/catalog/iphone-16-pro-max-front-cutout.webp",
        ],
      },
      {
        id: "titanio-natural",
        name: "Titânio Natural",
        hex: "#B8B3AA",
        images: [
          "/images/catalog/iphone-16-pro-max-back-cutout.webp",
          "/images/catalog/iphone-16-pro-max-front-cutout.webp",
        ],
      },
      {
        id: "titanio-branco",
        name: "Titânio Branco",
        hex: "#EEECE7",
        images: [
          "/images/catalog/iphone-16-pro-max-front-cutout.webp",
          "/images/catalog/iphone-16-pro-max-back-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Aparelho novo, lacrado. Consulte unidades disponíveis e opções de troca com nossa equipe.",
    highlights: [
      "Tela Super Retina XDR de 6,9\" com bordas ultrafinas",
      "Estrutura em titânio grau 5 · Chip A18 Pro",
      "Controle da Câmera dedicado e gravação 4K Dolby Vision 120 qps",
      "Cores oficiais: Titânio-Deserto, Preto, Natural e Branco",
    ],
    description:
      "A maior tela Super Retina XDR da geração 16 Pro, corpo em titânio grau 5 e sistema de câmeras Pro de 48 MP com zoom óptico 5x. Explore todos os acabamentos oficiais em 3D.",
  },
  {
    slug: "iphone-15-pro-novo",
    name: "iPhone 15 Pro",
    family: "15 Pro",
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
    conditionSummary: "Consulte disponibilidade em versões novas e seminovas selecionadas pela equipe LB CONNECT.",
    highlights: [
      "Estrutura em titânio aeroespacial escovado",
      "Tela Super Retina XDR 6,1\" com ProMotion 120 Hz",
      "Chip A17 Pro · Botão de Ação personalizável",
      "Conector USB-C com transferência de alta velocidade",
    ],
    description:
      "Design em titânio escovado, botão de Ação personalizável e sistema de câmeras Pro de 48 MP. Atendimento consultivo da LB CONNECT para escolher o acabamento e a capacidade ideais.",
  },
  {
    slug: "iphone-14-pro-seminovo",
    name: "iPhone 14 Pro",
    family: "14 Pro",
    category: "iphone",
    condition: "seminovo",
    model3d: "iphone-14-pro",
    featured: false,
    storageOptions: ["128 GB", "256 GB", "512 GB", "1 TB"],
    colors: [
      {
        id: "preto-espacial",
        name: "Preto-Espacial",
        hex: "#232326",
        images: [
          "/images/catalog/iphone-14-pro-back-cutout.webp",
          "/images/catalog/iphone-14-pro-front-cutout.webp",
        ],
      },
      {
        id: "roxo-profundo",
        name: "Roxo-Profundo",
        hex: "#594C67",
        images: [
          "/images/catalog/iphone-14-pro-back-cutout.webp",
          "/images/catalog/iphone-14-pro-front-cutout.webp",
        ],
      },
      {
        id: "prateado",
        name: "Prateado",
        hex: "#E5E5E3",
        images: [
          "/images/catalog/iphone-14-pro-back-cutout.webp",
          "/images/catalog/iphone-14-pro-front-cutout.webp",
        ],
      },
      {
        id: "dourado",
        name: "Dourado",
        hex: "#EFE2C4",
        images: [
          "/images/catalog/iphone-14-pro-back-cutout.webp",
          "/images/catalog/iphone-14-pro-front-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Seminovo selecionado pela curadoria LB CONNECT. Consulte unidades revisadas, fotos reais e saúde de bateria.",
    highlights: [
      "Dynamic Island · Tela Super Retina XDR 6,1\" sempre ativa",
      "Câmera grande-angular Pro de 48 MP · Chip A16 Bionic",
      "Acabamento em aço inoxidável cirúrgico e vidro fosco",
      "Curadoria técnica presencial na Av. Assis Brasil, 3982",
    ],
    description:
      "O iPhone que inaugurou a Dynamic Island e o sensor Pro de 48 MP, selecionado individualmente pela curadoria técnica da LB CONNECT em Porto Alegre.",
  },
  {
    slug: "iphone-13-pro-max-seminovo",
    name: "iPhone 13 Pro Max",
    family: "13 Pro",
    category: "iphone",
    condition: "seminovo",
    model3d: "iphone-13-pro-max",
    featured: false,
    storageOptions: ["128 GB", "256 GB", "512 GB", "1 TB"],
    colors: [
      {
        id: "azul-sierra",
        name: "Azul-Sierra",
        hex: "#A5C0D9",
        images: [
          "/images/catalog/iphone-13-pro-max-back-cutout.webp",
          "/images/catalog/iphone-13-pro-max-front-cutout.webp",
        ],
      },
      {
        id: "grafite",
        name: "Grafite",
        hex: "#464543",
        images: [
          "/images/catalog/iphone-13-pro-max-back-cutout.webp",
          "/images/catalog/iphone-13-pro-max-front-cutout.webp",
        ],
      },
      {
        id: "prateado",
        name: "Prateado",
        hex: "#E5E5E3",
        images: [
          "/images/catalog/iphone-13-pro-max-back-cutout.webp",
          "/images/catalog/iphone-13-pro-max-front-cutout.webp",
        ],
      },
      {
        id: "dourado",
        name: "Dourado",
        hex: "#F1E3C6",
        images: [
          "/images/catalog/iphone-13-pro-max-back-cutout.webp",
          "/images/catalog/iphone-13-pro-max-front-cutout.webp",
        ],
      },
      {
        id: "verde-alpino",
        name: "Verde-Alpino",
        hex: "#4C5C4A",
        images: [
          "/images/catalog/iphone-13-pro-max-back-cutout.webp",
          "/images/catalog/iphone-13-pro-max-front-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Seminovo revisado pela equipe LB CONNECT. Consulte cores e capacidades disponíveis em loja.",
    highlights: [
      "Tela Super Retina XDR 6,7\" com ProMotion 120 Hz",
      "Sistema triplo de câmeras Pro com modo Cinema e macro",
      "Estrutura em aço inoxidável cirúrgico · Chip A15 Bionic",
      "Cores oficiais: Azul-Sierra, Grafite, Prateado, Dourado e Verde-Alpino",
    ],
    description:
      "Referência em tela ampla de 6,7\" e autonomia na linha seminova Pro. Explore todas as cinco cores oficiais em 3D e consulte unidades verificadas com nossa equipe.",
  },
  {
    slug: "iphone-12-pro-seminovo",
    name: "iPhone 12 Pro",
    family: "12 Pro",
    category: "iphone",
    condition: "seminovo",
    model3d: "iphone-12-pro",
    featured: false,
    storageOptions: ["128 GB", "256 GB", "512 GB"],
    colors: [
      {
        id: "azul-pacifico",
        name: "Azul-Pacífico",
        hex: "#2F576A",
        images: [
          "/images/catalog/iphone-12-pro-back-cutout.webp",
          "/images/catalog/iphone-12-pro-front-cutout.webp",
        ],
      },
      {
        id: "grafite",
        name: "Grafite",
        hex: "#464543",
        images: [
          "/images/catalog/iphone-12-pro-back-cutout.webp",
          "/images/catalog/iphone-12-pro-front-cutout.webp",
        ],
      },
      {
        id: "prateado",
        name: "Prateado",
        hex: "#E5E5E3",
        images: [
          "/images/catalog/iphone-12-pro-back-cutout.webp",
          "/images/catalog/iphone-12-pro-front-cutout.webp",
        ],
      },
      {
        id: "dourado",
        name: "Dourado",
        hex: "#F1E3C6",
        images: [
          "/images/catalog/iphone-12-pro-back-cutout.webp",
          "/images/catalog/iphone-12-pro-front-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Seminovo verificado pela curadoria LB CONNECT. Consulte unidades disponíveis pelo WhatsApp.",
    highlights: [
      "Design de bordas planas em aço inoxidável cirúrgico",
      "Sistema de câmera Pro tripla com scanner LiDAR",
      "Tela Super Retina XDR 6,1\" com Ceramic Shield e 5G",
      "Cores oficiais: Azul-Pacífico, Grafite, Prateado e Dourado",
    ],
    description:
      "Acabamento em aço inoxidável polido, scanner LiDAR e compatibilidade 5G em unidades seminovas conferidas presencialmente pela LB CONNECT.",
  },
  {
    slug: "iphone-11-seminovo",
    name: "iPhone 11",
    family: "11",
    category: "iphone",
    condition: "seminovo",
    model3d: "iphone-11",
    featured: false,
    storageOptions: ["64 GB", "128 GB", "256 GB"],
    colors: [
      {
        id: "roxo",
        name: "Roxo",
        hex: "#CFC4E3",
        images: [
          "/images/catalog/iphone-11-back-cutout.webp",
          "/images/catalog/iphone-11-front-cutout.webp",
        ],
      },
      {
        id: "preto",
        name: "Preto",
        hex: "#1D1D1F",
        images: [
          "/images/catalog/iphone-11-back-cutout.webp",
          "/images/catalog/iphone-11-front-cutout.webp",
        ],
      },
      {
        id: "branco",
        name: "Branco",
        hex: "#F5F4F0",
        images: [
          "/images/catalog/iphone-11-back-cutout.webp",
          "/images/catalog/iphone-11-front-cutout.webp",
        ],
      },
      {
        id: "verde",
        name: "Verde",
        hex: "#B4E1CE",
        images: [
          "/images/catalog/iphone-11-back-cutout.webp",
          "/images/catalog/iphone-11-front-cutout.webp",
        ],
      },
      {
        id: "amarelo",
        name: "Amarelo",
        hex: "#FBE58B",
        images: [
          "/images/catalog/iphone-11-back-cutout.webp",
          "/images/catalog/iphone-11-front-cutout.webp",
        ],
      },
      {
        id: "vermelho",
        name: "(PRODUCT)RED",
        hex: "#C82333",
        images: [
          "/images/catalog/iphone-11-back-cutout.webp",
          "/images/catalog/iphone-11-front-cutout.webp",
        ],
      },
    ],
    conditionSummary: "Seminovo selecionado pela LB CONNECT. Consulte unidades disponíveis e estado detalhado com nossa equipe.",
    highlights: [
      "Sistema de câmera dupla de 12 MP (ultra-angular e grande-angular)",
      "Tela Liquid Retina HD de 6,1\" com Face ID",
      "Estrutura em alumínio aeroespacial e vidro brilhante",
      "Todas as 6 cores oficiais: Roxo, Preto, Branco, Verde, Amarelo e (PRODUCT)RED",
    ],
    description:
      "Porta de entrada confiável para o ecossistema Apple, com sistema de câmera dupla, Face ID e todas as seis cores oficiais da linha disponíveis para explorar em 3D.",
  },
  {
    slug: "iphone-duo",
    name: "iPhone Duo",
    family: "Duo",
    category: "iphone",
    condition: "novo",
    model3d: "iphone-duo",
    featured: false,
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

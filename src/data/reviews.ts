export interface CustomerReview {
  id: string;
  author: string;
  initials: string;
  dateLabel: string;
  quote: string;
  source: "Google";
}

/**
 * Avaliações reais de clientes no Google fornecidas diretamente pela LB CONNECT.
 * Mantidas separadas dos componentes visuais para fácil atualização.
 */
export const customerReviews: CustomerReview[] = [
  {
    id: "michael-santos",
    author: "Michael Santos",
    initials: "MS",
    dateLabel: "5 dias atrás",
    quote:
      "Comprei um iPhone meio que na urgência com eles pois estava precisando dar de presente. Pesquisei várias lojas, a única que me deu retorno mais rápido e preços bons e que me entregava o produto em tempo recorde. Atendimento perfeito, super indico!",
    source: "Google",
  },
  {
    id: "gabriela-mello",
    author: "Gabriela Mello",
    initials: "GM",
    dateLabel: "5 dias atrás",
    quote:
      "Já sou cliente da LB desde 2023, e dessa vez não foi diferente, não podia deixar de realizar a compra com eles, pois o atendimento é feito com atenção e gentileza, e o aparelho que peguei em 2023 funciona até hoje, sem problemas.",
    source: "Google",
  },
  {
    id: "moises-santos",
    author: "Moisés Santos",
    initials: "MS",
    dateLabel: "1 mês atrás",
    quote:
      "Conheci a LB Connect através do Instagram. Enviei mensagem via WhatsApp para fazer uma cotação para trocar meu aparelho e de pronto fui atendido, e me chamou a atenção que mesmo após o horário seguiram me atendendo.",
    source: "Google",
  },
  {
    id: "paola-dorneles",
    author: "Paola Dorneles",
    initials: "PD",
    dateLabel: "5 dias atrás",
    quote: "Atendimento muito bom, meninas atenciosas e amei meu aparelho!",
    source: "Google",
  },
  {
    id: "guilherme-souza",
    author: "Guilherme Souza",
    initials: "GS",
    dateLabel: "4 meses atrás",
    quote:
      "Quero registrar minha satisfação com a loja porque hoje em dia é difícil encontrar um atendimento tão atencioso e transparente. Desde o primeiro contato fui tratado com muito respeito, sem pressa e com todas as informações necessárias.",
    source: "Google",
  },
  {
    id: "carla-vieira",
    author: "Carla Vieira de Souza",
    initials: "CV",
    dateLabel: "4 meses atrás",
    quote:
      "Minha experiência com a loja foi excelente. Desde o primeiro atendimento percebi o profissionalismo e a atenção da equipe. Tiraram todas as minhas dúvidas, explicaram as diferenças entre os modelos de iPhone e me ajudaram a escolher a melhor opção.",
    source: "Google",
  },
  {
    id: "jenifer-rosa",
    author: "Jenifer Rosa",
    initials: "JR",
    dateLabel: "2 semanas atrás",
    quote:
      "Comprei meu iPhone, recebi toda atenção da equipe. Aparelho seminovo bem cuidado. Agradeço a paciência e formalidade da vendedora Júlia, ótimo atendimento!",
    source: "Google",
  },
  {
    id: "thayna-mickaella",
    author: "Thayná Mickaella",
    initials: "TM",
    dateLabel: "1 mês atrás",
    quote: "Atendimento ótimo, lugar aconchegante, as meninas super educadas e atenciosas.",
    source: "Google",
  },
  {
    id: "ro",
    author: "RÒ",
    initials: "RÒ",
    dateLabel: "4 semanas atrás",
    quote:
      "Minha experiência com a LB Connect foi excelente! Atendimento maravilhoso, equipe atenciosa e prestativa, sempre disposta a ajudar. O aparelho perfeito, em ótimas condições e superou minhas expectativas.",
    source: "Google",
  },
  {
    id: "emelin-correa",
    author: "Emelin Corrêa",
    initials: "EC",
    dateLabel: "4 semanas atrás",
    quote:
      "Experiência excelente, desde o atendimento até o fim da compra, fui super atendida pela equipe. Gostei muito da atenção, dedicação e do cuidado no atendimento. Super recomendo a loja e faria negócio novamente!",
    source: "Google",
  },
  {
    id: "emilly-maciel",
    author: "Emilly Maciel",
    initials: "EM",
    dateLabel: "1 semana atrás",
    quote:
      "Atendimento maravilhoso, atendente super atenciosa, aparelho chegou do jeitinho que mostraram nas fotos e vídeos. Amei!",
    source: "Google",
  },
  {
    id: "sara-pacheco",
    author: "Sara Pacheco",
    initials: "SP",
    dateLabel: "4 meses atrás",
    quote:
      "Eu amo ser atendida na LB! O atendimento é sempre impecável. Os vendedores são muito atenciosos, têm paciência para explicar tudo e sempre apresentam o melhor custo-benefício de acordo com o que a gente realmente precisa.",
    source: "Google",
  },
  {
    id: "carolin-souza",
    author: "Carolin Souza",
    initials: "CS",
    dateLabel: "1 mês atrás",
    quote:
      "Atendimento excelente! Fui muito bem atendida pelo WhatsApp. O iPhone foi entregue por motoboy e chegou certinho, em perfeito estado. Gostei muito da experiência e da atenção da loja em todo o processo. Recomendo!",
    source: "Google",
  },
];

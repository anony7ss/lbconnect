import { brand } from "@/config/brand";
import { pageMetadata } from "@/lib/metadata";
import { LegalDocument, type LegalArticle } from "@/components/legal/legal-document";

export const metadata = pageMetadata(
  "Termos de Uso e Créditos",
  `Termos de Uso completos da ${brand.name}: regras de navegação, disponibilidade do site, catálogo informativo, direitos do consumidor, propriedade intelectual e licenças.`,
  "/termos",
);

const ARTICLES: LegalArticle[] = [
  {
    id: "art-1",
    number: "Art. 1º",
    shortLabel: "Art. 1º",
    title: "Objeto, escopo e aceitação integral",
    paragraphs: [
      `Estes Termos de Uso regulam o acesso e a utilização do site institucional e catálogo informativo da ${brand.name}, em operação desde ${brand.foundedYear} com sede física em ${brand.fullAddress}.`,
      "Ao acessar, navegar ou interagir com qualquer página, recurso 3D, catálogo ou canal de contato disponibilizado nesta plataforma, o visitante declara ter lido, compreendido e aceito integralmente estes Termos, bem como a Política de Privacidade e a Política de Cookies vigentes.",
    ],
  },
  {
    id: "art-2",
    number: "Art. 2º",
    shortLabel: "Art. 2º",
    title: "Natureza informativa do catálogo e ausência de checkout online",
    paragraphs: [
      `O catálogo exibido neste site tem finalidade exclusivamente informativa e consultiva, apresentando linhas de referência de iPhones (novos e seminovos), produtos Apple e serviços oferecidos pela ${brand.name}.`,
      "Esta plataforma não realiza cobrança eletrônica, processamento de cartão de crédito nem fechamento automático de pedidos online. Valores atualizados, disponibilidade real em estoque, cores, capacidades, estado detalhado de unidades seminovas, formas de pagamento e prazos são confirmados individualmente pela equipe em atendimento presencial ou via WhatsApp.",
    ],
    bullets: [
      "A exibição de modelos, imagens ou representações 3D não constitui reserva de estoque nem oferta vinculativa de disponibilidade imediata.",
      "Preços e condições comerciais somente passam a vigorar após confirmação expressa e atualizada fornecida pela equipe da loja no momento do atendimento.",
      "Imagens e modelos 3D interativos possuem caráter ilustrativo para demonstração de formato e acabamentos.",
    ],
  },
  {
    id: "art-3",
    number: "Art. 3º",
    shortLabel: "Art. 3º",
    title: "Disponibilidade do site, manutenções e isenção por indisponibilidade",
    paragraphs: [
      'O site é oferecido nas modalidades "como está" (as is) e "conforme disponível" (as available). Embora a LB CONNECT adote boas práticas técnicas para preservar a estabilidade da plataforma, não há garantia de funcionamento contínuo, ininterrupto, em tempo integral ou livre de erros.',
      "A LB CONNECT fica expressamente isenta de qualquer responsabilidade civil, indenização, multa, compensação ou penalidade caso o site permaneça fora do ar, lento, parcialmente acessível ou temporariamente suspenso — por minutos, horas, dias ou qualquer período indeterminado.",
    ],
    bullets: [
      "Manutenções programadas ou emergenciais, atualizações de segurança, melhorias visuais ou migrações de servidor.",
      "Falhas em provedores de hospedagem, redes de telecomunicação, DNS, energia elétrica ou serviços de terceiros.",
      "Ataques cibernéticos, incidentes de força maior ou caso fortuito, nos termos do art. 393 do Código Civil Brasileiro.",
      "Suspensão voluntária ou descontinuidade temporária da plataforma a critério exclusivo da administração.",
    ],
    note: `Durante qualquer período de indisponibilidade do site, a ${brand.name} permanece à disposição para atendimento presencial em ${brand.fullAddress}.`,
  },
  {
    id: "art-4",
    number: "Art. 4º",
    shortLabel: "Art. 4º",
    title: "Regras de conduta e uso proibido",
    paragraphs: [
      "O visitante compromete-se a utilizar o site de forma lícita, ética e compatível com a legislação brasileira, sendo expressamente vedado:",
    ],
    bullets: [
      "Realizar raspagem automatizada abusiva (scraping), coleta massiva de dados ou sobrecarga proposital de requisições (DoS/DDoS).",
      "Tentar explorar vulnerabilidades, burlar medidas de segurança, injetar código malicioso ou acessar áreas não públicas da infraestrutura.",
      "Reproduzir, clonar ou utilizar o nome, a marca, a identidade visual ou os conteúdos da LB CONNECT para induzir consumidores a erro ou aplicar fraudes.",
      "Utilizar os canais de contato para envio de spam, conteúdo ilícito, ofensivo ou contrário à boa-fé.",
    ],
  },
  {
    id: "art-5",
    number: "Art. 5º",
    shortLabel: "Art. 5º",
    title: "Assistência técnica e atendimento presencial",
    paragraphs: [
      `Os serviços de assistência técnica, avaliações de aparelhos seminovos, entregas e retiradas são conduzidos mediante atendimento direto da equipe da ${brand.name} na sede física localizada em ${brand.fullAddress}.`,
      "Informações preliminares trocadas pelo WhatsApp têm caráter orientativo. Todo diagnóstico técnico definitivo, orçamento de reparo e verificação física de dispositivos dependem da inspeção presencial do aparelho pela equipe especializada.",
    ],
  },
  {
    id: "art-6",
    number: "Art. 6º",
    shortLabel: "Art. 6º",
    title: "Direitos do consumidor e transparência comercial",
    paragraphs: [
      "Em todas as operações comerciais efetivamente concluídas com consumidores — presenciais ou formalizadas pelos canais oficiais da loja —, aplicam-se integralmente as normas do Código de Defesa do Consumidor (Lei nº 8.078/1990).",
      "Quando aplicável a contratações realizadas fora do estabelecimento comercial, é respeitado o direito de arrependimento previsto no art. 49 do CDC e no Decreto nº 7.962/2013, bem como as garantias legais cabíveis, sendo todas as condições específicas informadas com clareza antes da conclusão de qualquer negócio.",
    ],
  },
  {
    id: "art-7",
    number: "Art. 7º",
    shortLabel: "Art. 7º",
    title: "Propriedade intelectual e marcas registradas",
    paragraphs: [
      `A marca ${brand.name}, seu logotipo oficial, textos editoriais, fotografia proprietária, arquitetura de interface e código-fonte deste site são protegidos pela Lei de Direitos Autorais (Lei nº 9.610/1998) e pela Lei da Propriedade Industrial (Lei nº 9.279/1996), sendo proibida sua reprodução não autorizada.`,
      `Apple, iPhone, Super Retina XDR, Dynamic Island e demais denominações de produtos mencionadas são marcas registradas de titularidade exclusiva da Apple Inc. A ${brand.name} atua como revendedora independente e assistência técnica especializada em Porto Alegre desde ${brand.foundedYear}, não possuindo vínculo societário, representação oficial ou afiliação institucional com a Apple Inc.`,
    ],
  },
  {
    id: "art-8",
    number: "Art. 8º",
    shortLabel: "Art. 8º",
    title: "Links externos e integrações de terceiros",
    paragraphs: [
      "Para conveniência do visitante, o site disponibiliza redirecionamentos para plataformas externas (como WhatsApp, avaliações no Google, redes sociais oficiais quando ativas e rotas no Google Maps) e carregamento sob clique do mapa interativo.",
      "A LB CONNECT não gerencia, controla nem responde pela disponibilidade, veracidade, segurança ou práticas de privacidade de sites e aplicativos operados por terceiros, cabendo ao usuário consultar os respectivos termos dessas plataformas.",
    ],
  },
  {
    id: "art-9",
    number: "Art. 9º",
    shortLabel: "Art. 9º",
    title: "Limitação de responsabilidade técnica",
    paragraphs: [
      "Na máxima extensão permitida pela legislação brasileira, a LB CONNECT não se responsabiliza por danos indiretos, incidentais, lucros cessantes, perda de oportunidade ou incompatibilidades decorrentes do dispositivo, navegador, sistema operacional, aceleração gráfica (WebGL/3D) ou conexão de internet do visitante.",
      "Eventuais divergências de exibição de cores em tela decorrem das características de calibração de cada monitor ou smartphone e não substituem a conferência presencial ou confirmação direta com a equipe.",
    ],
  },
  {
    id: "art-10",
    number: "Art. 10",
    shortLabel: "Art. 10",
    title: "Créditos de modelos 3D, fontes e licenças abertas",
    paragraphs: [
      "Em respeito integral às licenças de software e mídia aberta utilizadas na construção desta experiência digital, registramos as atribuições obrigatórias:",
    ],
    bullets: [
      'Modelo 3D "iPhone 11" por atomle (Sketchfab), utilizado sob licença Creative Commons Attribution 4.0 International (CC-BY-4.0), otimizado para exibição web.',
      'Modelos 3D "iPhone 12 Pro" e "Apple iPhone 13 Pro Max" por DatSketch (Sketchfab), utilizados sob licença Creative Commons Attribution 4.0 International (CC-BY-4.0), otimizados para exibição web.',
      'Modelo 3D "iPhone 14 Pro" por mister dude (Sketchfab), utilizado sob licença Creative Commons Attribution 4.0 International (CC-BY-4.0), otimizado para exibição web.',
      'Modelo 3D "IPhone 15 Pro" por Sketcher (Sketchfab), utilizado sob licença Creative Commons Attribution 4.0 International (CC-BY-4.0), otimizado para exibição web.',
      'Modelo 3D "iPhone 16 Pro Max" por MajdyModels (Sketchfab), utilizado sob licença Creative Commons Attribution 4.0 International (CC-BY-4.0), otimizado para exibição web.',
      'Modelo 3D "iPhone 17 Pro" por Ranguel (Sketchfab), utilizado sob licença Creative Commons Attribution 4.0 International (CC-BY-4.0), otimizado para exibição web.',
      'Modelo 3D "iPhone Duo 3D Model" por PikkmeStudios (Sketchfab), utilizado sob licença Creative Commons Attribution 4.0 International (CC-BY-4.0), otimizado para exibição web.',
      "Modelo 3D demonstrativo adicional (iPhone 18 Pro Max em acabamento Prateado), otimizado localmente para apresentação visual.",
      "Tipografias Chango e Bricolage Grotesque hospedadas localmente sob licença SIL Open Font License (OFL 1.1).",
    ],
  },
  {
    id: "art-11",
    number: "Art. 11",
    shortLabel: "Art. 11",
    title: "Modificações do site e destes Termos",
    paragraphs: [
      "A LB CONNECT reserva-se o direito de alterar o layout, adicionar ou remover funcionalidades, atualizar informações do catálogo e revisar estes Termos de Uso a qualquer momento, sem necessidade de aviso prévio individual.",
      "A versão atualizada passa a vigorar imediatamente a partir de sua publicação nesta página. Recomenda-se a revisão periódica sempre que o usuário consultar a plataforma.",
    ],
  },
  {
    id: "art-12",
    number: "Art. 12",
    shortLabel: "Art. 12",
    title: "Legislação aplicável e foro competente",
    paragraphs: [
      "Estes Termos são regidos e interpretados exclusivamente pelas leis da República Federativa do Brasil, em especial o Marco Civil da Internet (Lei nº 12.965/2014), a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018), o Código Civil (Lei nº 10.406/2002) e o Código de Defesa do Consumidor (Lei nº 8.078/1990).",
      "Para dirimir quaisquer controvérsias oriundas deste documento, fica eleito o foro da Comarca de Porto Alegre — RS, ressalvado o foro de domicílio do consumidor quando aplicável nos termos do art. 101, inciso I, do Código de Defesa do Consumidor.",
    ],
  },
];

export default function TermosPage() {
  return (
    <LegalDocument
      activeDoc="termos"
      titlePrefix="Termos de"
      titleHighlight="Uso."
      lead={`Condições gerais de navegação, transparência comercial, isenção por indisponibilidade, direitos previstos na legislação brasileira e créditos de licenças do site oficial da ${brand.name}.`}
      legalBasis="Marco Civil (Lei 12.965/2014) · CDC (Lei 8.078/1990) · Código Civil"
      updatedLabel="Versão vigente · Atualizada"
      articles={ARTICLES}
    />
  );
}

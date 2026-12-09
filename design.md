# LB CONNECT — Direção de Arte, Identidade Visual e Experiência Digital (`design.md`)

> **Status do documento:** Contrato visual mestre v2 (alinhado ao redirecionamento aprovado: Preto & Branco ultra-clean + fontes do projeto Brasa + linguagem de seções de Sushi Kaisō e Brasa).  
> **Marca:** LB CONNECT — *Proporcionando conquistas desde 2019.*  
> **Sede:** Avenida Assis Brasil, 3982 — Porto Alegre, RS.  
> **Autoridade:** Toda decisão visual, tipográfica, cromática, espacial, fotográfica e de interface durante o desenvolvimento deve obedecer integralmente a este documento. Nenhuma decisão visual deve ser improvisada em código.

---

## 1. Conceito Criativo e Posicionamento Visual

### 1.1 Essência da Marca
A **LB CONNECT** atua desde **2019** na comercialização de iPhones novos e seminovos, produtos Apple e assistência técnica em Porto Alegre, com atendimento exclusivo e personalizado.

O objetivo deste projeto não é construir uma loja virtual de celulares nem replicar o site institucional da Apple. O objetivo é criar uma **experiência digital autoral de estúdio** que eleve a percepção da LB CONNECT ao patamar de marcas contemporâneas de tecnologia e varejo boutique: **confiável, precisa, desejável e humana**.

### 1.2 Conceito Visual: *Arquitetura em Titânio & Luz*
A direção de arte nasce do encontro entre duas forças complementares:
1. **Rigor Industrial & Luz de Estúdio:** Superfícies neutras de altíssimo contraste (escuro grafite/obsidiana nos momentos de dramatização do hardware 3D; porcelana clara nos momentos de clareza editorial e decisão de compra), filetes finos de `1px`, proporções geométricas e tipografia arquitetônica.
2. **Calor Editorial & Atendimento Pessoal:** Ritmo de leitura generoso, acentos tipográficos em serifa itálica nos pontos de emoção humana (*conquistas*, *atendimento pessoal*, *desde 2019*), fotografias com direção limpa e um fluxo de conversão consultivo direto via WhatsApp — nunca agressivo ou poluído.

### 1.3 O Que Este Site É — e O Que Ele Nunca Pode Ser
| A LB CONNECT É | A LB CONNECT NUNCA É (Anti-AI-Slop) |
|---|---|
| Experiência de marca com curadoria e catálogo editorial | Template genérico de Shopify / loja virtual de celulares |
| Contraste limpo entre escuro arquitetônico e claro porcelana | Dark mode gamer com glows roxos/azuis neon espalhados |
| Poucas seções memoráveis, cada uma com composição própria | Sequência repetitiva de 3 cards com ícone e borda arredondada |
| Geometria retilínea (`0px`–`4px`) com CTAs táteis em pill | `border-radius: 24px` e `glassmorphism` em absolutamente tudo |
| iPhone 15 Pro 3D integrado à luz, câmera e tipografia | Modelo 3D genérico girando em loop sem contexto narrativo |
| Texto conciso, direto, confiante e factual | Copy comercial exagerado ("O MELHOR PREÇO DO BRASIL!!!") |
| Identidade proprietária inspirada na logo oficial | Cópia estrutural de apple.com ou visual de dashboard SaaS |

---

## 2. Auditoria de Referências Reais (Projetos Inspecionados)

Antes de definir o sistema visual da LB CONNECT, foram inspecionados os códigos-fonte completos dos projetos de referência no ambiente de trabalho:

| Projeto Inspecionado | Diretório Real | O Que Aproveitamos na LB CONNECT | O Que Adaptamos ou Descartamos |
|---|---|---|---|
| **Sushi Kaisō** | `Desktop/crav-burger-main/ddd` | Palco de Hero em camadas (`hero-stage` + `hero-foot`), tipografia monumental que se afasta lateralmente no scroll, pausa automática de animações fora da tela, cache de regiões `[data-nav]` sem layout thrashing, `theme-color` dinâmico para iOS/Safari, `[data-words]` com scrub no manifesto, `[data-clip]` com contra-zoom. | Descartamos a estética ilustrativa japonesa, o cursor temático de hashi e a função `motionAllowed() { return true }` (na LB CONNECT `prefers-reduced-motion` será estritamente respeitado). |
| **Brasa / Crav Burger** | `Desktop/crav-burger-main/novo` | Escala tipográfica ousada no Hero, foco acessível restaurado em `<main>` após transição de rota, prefetch de rota no hover (`TransitionLink`), busca de catálogo com normalização sem acentos, rigor de breakpoints extremos (`340px` a `2560px`), validação com Playwright + axe-core + Lighthouse. | Descartamos a estética festiva multicolorida, formas orgânicas onduladas, a dependência redundante `motion` (usada apenas em 1 botão) e o retorno da navbar que exigia 4 gestos para cima. |
| **Varisa Clínica** | `Desktop/crav-burger-main/Varisa` | Arquitetura modular de CSS (`tokens`, `base`, `components`, `motion`), navbar híbrida transparente → compacta com links desktop limpos + cortina fullscreen numerada (`01–05`), índice editorial de produtos sem cara de e-commerce, seção de experiência com coluna sticky + barra de progresso vertical, Google Maps carregado sob demanda, cursor editorial em Top Layer (`popover="manual"`), `isLowPower()` e script anti-FOUC de `prefers-reduced-motion`, configuração comercial com Zod sem inventar dados. | Adaptamos a paleta mineral/terrosa e a serifa clássica dominante para uma linguagem de precisão tecnológica contemporânea (Space Grotesk + acento cirúrgico Instrument Serif + azul da marca). |
| **Planetoño** | `Desktop/crav-burger-main/recr` | Desacoplamento entre `ScrollTrigger.onUpdate` e a cena Three.js (zero re-render React por frame), câmeras dedicadas desktop vs mobile, `dispose()` rigoroso de GPU e timeout de segurança no carregamento 3D. | Descartamos Rive, Lottie, áudio automático, shading toon e carregamento simultâneo de múltiplos modelos pesados; adotamos R3F v9 + Drei v10 com lighting PBR realista para o titânio do iPhone 15 Pro. |
| **Moot Burger & Benittes** | `Desktop/Aplicativos/templete` · `Desktop/benn` | Detecção de `saveData` para experiência leve, palco com altura reservada zero-CLS (Moot) e disciplina cromática de branco + preto + um único azul de marca (Benittes). | Descartamos o painel administrativo e fluxos específicos de gastronomia/oficina. |

---

## 3. Identidade Visual da LB CONNECT e Anatomia da Logo Oficial

### 3.1 Diagnóstico Real da Logo Oficial (Inspecionada)
A logo oficial fornecida como referência visual (`400 × 400 px`, PNG RGB/RGBA sem transparência, fundo branco `#FFFFFF`) possui uma identidade gráfica limpa, icônica e de alto contraste:
- **Símbolo principal:** Silhueta clássica da maçã em **preto sólido (`#000000`)** contendo o monograma geométrico ultra-bold **`LB`** vazado em **branco puro (`#FFFFFF`)** com encaixe modular entre o `L` e o `B`.
- **Assinatura tipográfica:** Palavra **`CONNECT`** abaixo do símbolo, em caixa alta, sans-serif geométrica bold com espaçamento entre letras (*tracking*) generoso.
- **Selo de Autenticidade (Verified Badge):** Posicionado no canto inferior direito do símbolo, um selo recortado (*scalloped*) com traço preto, preenchimento em **Azul Verificado `#0A83CD`** (`RGB 10, 131, 205`) e checkmark branco no centro.

> **Insight Criativo Central:** Na marca original, mais de **90% da área é P&B puro (preto + branco)** e apenas **o selo verificado carrega o azul `#0A83CD`**. Esse selo comunica instantaneamente **procedência, verificação e confiança**. Portanto, todo o sistema visual do site espelha exatamente essa proporção: arquitetura monocromática de alto contraste (preto obsidiana + branco/porcelana) pontuada cirurgicamente pelo **Azul Verificado LB CONNECT**.

### 3.2 Preservação da Marca e Aplicação em Fundos Claros e Escuros
- **Regra inegociável:** A logo original **jamais** será redesenhada arbitrariamente, distorcida, esticada ou adulterada por filtros.
- **Limitação técnica do arquivo atual:** O PNG recebido (`400 × 400 px`) possui fundo branco opaco (`#FFFFFF`).
  - **Ideal para produção:** Solicitar o arquivo mestre vetorial (`SVG`/`AI`/`PDF`) ou PNG transparente de alta resolução (`>= 1200 px`), contendo a versão positiva (preta + selo `#0A83CD` para fundos claros) e a versão negativa (branca + selo `#0A83CD` preservado para fundos escuros `#090B0F`).
  - **Aplicação na Navbar:** Como a logo original é um emblema vertical (`1:1`), na barra de navegação horizontal ela deve ser aplicada com respiro generoso (`height: 34px–40px`) acompanhada de uma trava horizontal limpa — ou usando exclusivamente o símbolo oficial em versão transparente + assinatura `LB CONNECT` alinhada, **nunca** colando um quadrado branco opaco sobre o Hero escuro `#090B0F`.
- **Área de respiro (Clear Space):** Mínimo de `12px` livres em todos os lados; altura mínima absoluta de `28px` em mobile compacto.

---

## 4. Sistema Cromático (Calibrado pela Logo Oficial `#0A83CD`)

A paleta segue a **regra 80 / 15 / 5** — tradução direta da proporção real da logo: 80% neutros arquitetônicos (preto obsidiana + branco/porcelana), 15% tintas de leitura e filetes estruturais, e **no máximo 5% do Azul Verificado `#0A83CD` e seus derivados WCAG AA**.

### 4.1 Tokens de Superfície (Preto & Branco Ultra-Clean)
| Token CSS | Nome | Hex | Uso Exclusivo |
|---|---|---|---|
| `--bg-white` | Pure White | `#FFFFFF` | Fundo principal do site: Hero 3D, Manifesto Editorial, Universo Apple (Kaiten), Localização, cabeçalhos internos e cards de produto. |
| `--bg-soft` | Studio Platinum | `#EAECEF` | Alternância de alto contraste limpo: disco de estúdio atrás do Hero 3D, Produtos em Destaque, Final CTA e corpo do catálogo (`/catalogo`). |
| `--bg-black` | Pure Black | `#0A0A0A` | Contraste máximo cirúrgico: Faixa Marquee, Experiência LB CONNECT (Anatomy com anéis SVG), Menu Fullscreen, modal de consulta e Footer Monumental. |
| `--bg-black-soft` | Deep Surface | `#141416` | Superfície elevada dentro de modais escuros. |

### 4.2 Tokens de Texto e Divisores
| Token CSS | Valor | Contraste Alvo | Uso |
|---|---|---|---|
| `--ink` | `#0A0A0A` | `> 19:1` em `#FFFFFF` | Títulos `Chango`, textos principais, botões primários em fundo claro. |
| `--ink-muted` | `#5A5A62` | `> 6.5:1` em `#FFFFFF` | Parágrafos de apoio e descrições em fundos claros. |
| `--ink-subtle` | `#76767F` | `>= 4.6:1` em `#FFFFFF` | Metadados discretos e legendas em claro. |
| `--ink-light` | `#FFFFFF` | `> 19:1` em `#0A0A0A` | Títulos e texto principal em fundos pretos. |
| `--ink-light-muted` | `#A1A1AA` | `> 7.5:1` em `#0A0A0A` | Descrições e rodapé em fundos pretos. |
| `--line-dark` | `rgba(10, 10, 10, 0.1)` | — | Filetes sutis sobre fundos brancos e cinza suave. |
| `--line-light` | `rgba(255, 255, 255, 0.14)` | — | Filetes sutis sobre fundos pretos. |

### 4.3 Tokens de Destaque (Azul Verificado LB CONNECT — Matiz Exato `203°`)
Derivados matematicamente do pixel dominante real da logo (`#0A83CD`, `RGB 10, 131, 205`) para garantir **fidelidade cromática + aprovação WCAG AA/AAA em todos os fundos**:

| Token CSS | Hex | Contraste Verificado | Uso Permitido |
|---|---|---|---|
| `--brand-blue` | `#0A83CD` | `4.82:1` em `#090B0F` · `4.08:1` em `#FFFFFF` | Cor-mãe fiel da logo: selo verificado, pontos indicadores, ícones gráficos, trilha ativa de progresso, rim light 3D. |
| `--brand-blue-action` | `#0870B2` | `5.29:1` c/ `#FFFFFF` · `4.93:1` em `#F6F7F9` | Botão CTA primário (`Consultar iPhones` / `Explorar catálogo`), foco de teclado e textos/links azuis sobre fundo claro (WCAG AA). |
| `--brand-blue-hover` | `#065C94` | `7.08:1` c/ `#FFFFFF` (AAA) | Estado hover do botão primário e micro-interação de clique. |
| `--brand-blue-on-dark` | `#38A8F5` | `7.58:1` em `#090B0F` · `7.05:1` em `#11151C` (AAA) | Destaques tipográficos `<em>`, links ativos e traços de precisão sobre superfícies escuras. |
| `--brand-blue-tint` | `rgba(10, 131, 205, 0.09)` | — | Fundo sutil de filtro/chip selecionado no claro (nunca blocos grandes). |
| `--brand-blue-rim` | `#0A83CD` | — | Luz lateral fria de recorte (rim light) de baixa intensidade na cena 3D, refletindo o tom exato do selo da logo no titânio escovado. |

### 4.4 Estados Semânticos do Catálogo
- **Novo (Lacrado):** Ponto sólido `--brand-blue` + texto `--ink-primary` em tag fina com borda hairline.
- **Seminovo (Selecionado):** Ponto vazado/anodizado `--ink-secondary` + borda hairline, com leitura limpa e prestigiosa (nunca com cara de "usado barato").
- **Disponível (quando informado):** `#15803D` (claro) / `#4ADE80` (escuro).
- **Sob consulta / Encomenda (quando informado):** `#9A6700` (claro) / `#FBBF24` (escuro).

### 4.5 Regra Rígida de Contenção do Azul
- **Nunca** usar o azul como cor de fundo de uma seção inteira.
- **Nunca** criar gradientes azul-roxo, azul-ciano neon ou sombras `box-shadow` coloridas brilhantes em botões ou cards.
- Em uma mesma dobra de tela, o azul deve guiar o olhar para **no máximo 1 ou 2 pontos focais** (CTA principal + marcador técnico sutil).

---

## 5. Sistema Tipográfico

Todas as famílias serão servidas **100% localmente em `.woff2` via `next/font/local`** (copiadas de pacotes `@fontsource/*` OFL durante o setup), garantindo zero requisição externa de fontes, `display: "swap"`, suporte completo a acentuação em português (`á, à, â, ã, é, ê, í, ó, ô, õ, ú, ç`) e estabilidade absoluta de CLS.

### 5.1 Famílias e Papéis (Mesmas Fontes do Projeto Brasa)
| Papel | Token CSS | Família | Pesos Locais | Personalidade e Uso |
|---|---|---|---|---|
| **Display & Títulos** | `--font-display` | **Chango** | `400` | Display bold marcante, assinatura editorial herdada do projeto Brasa (`letter-spacing: -0.055em`). Usada no Hero, títulos de seção, nomes de produto, `.text-link`, Marquee e wordmark monumental `LB CONNECT`. |
| **Corpo & Interface** | `--font-body` | **Bricolage Grotesque** | `400`, `500`, `600`, `700` | Grotesque contemporânea expressiva e limpidíssima em parágrafos, navegação, botões, filtros, catálogo e fichas técnicas. |

### 5.2 Escala Tipográfica Fluida (`clamp`)
| Nível | Elemento | Família | Tamanho | Line-Height | Letter-Spacing |
|---|---|---|---|---|---|
| **Display Monumental** | Hero H1 / Footer Wordmark | `Chango 400` | `clamp(2.85rem, 9.4vw, 8.6rem)` | `0.92` | `-0.06em` |
| **H1 Página Interna** | `/catalogo`, `/assistencia`, `/sobre` | `Chango 400` | `clamp(2.4rem, 5.8vw, 5.2rem)` | `0.98` | `-0.055em` |
| **H2 Seção** | Títulos de seção na Home | `Chango 400` | `clamp(2rem, 4.4vw, 4.1rem)` | `1.02` | `-0.055em` |
| **Manifesto Statement** | Frase principal `[data-words]` | `Bricolage Grotesque 600` | `clamp(1.65rem, 3.5vw, 3.1rem)` | `1.22` | `-0.03em` |
| **H3 Item / Pilar** | Títulos de modelos e pilares | `Chango 400` | `clamp(1.06rem, 1.45vw, 1.3rem)` | `1.18` | `-0.04em` |
| **Lead Editorial** | Subtítulos de Hero e abertura | `Bricolage Grotesque 500/700` | `clamp(0.95rem, 1.25vw, 1.14rem)` | `1.55` | `-0.01em` |
| **Corpo** | Textos corridos | `Bricolage Grotesque 500` | `1rem` (`16px`) | `1.55` | `-0.01em` |

**Regra de `<em>`:** Dentro de H1/H2 (`Chango`), `<em>` mantém `font-style: normal` e recebe o destaque cirúrgico `--brand-blue-action` (`#0870B2` em claro) ou `--brand-blue-on-dark` (`#38A8F5` em preto). Zero ruído de eyebrows ou strings mono desnecessárias.

---

## 6. Grid, Espaçamento e Geometria

### 6.1 Grid e Contêineres
- `--container-max`: `1440px` (centralizado, garantindo leitura proporcional mesmo em monitores ultrawide `2560px`).
- `--pad-x`: `clamp(20px, 4.5vw, 72px)` (margem lateral fluida idêntica à disciplina da Varisa/Sushi).
- `--sec-y`: `clamp(84px, 9.5vw, 152px)` (respiro vertical generoso entre seções).
- Grid desktop: 12 colunas conceituais com `gap: clamp(20px, 2.8vw, 40px)`, priorizando **composições assimétricas intencionais** (`1.15fr / 0.85fr`, `0.42fr / 0.58fr`, `0.38fr / 0.62fr`) ao invés de colunas simétricas repetitivas.

### 6.2 Hierarquia de Raios (Fim do "Tudo Arredondado")
| Categoria | Token | Valor | Aplicação |
|---|---|---|---|
| Superfícies editoriais & fotos | `--radius-none` | `0px` | Fotografias de estúdio, banners, fachada da loja, painel de mapa, linhas de índice editorial. |
| Componentes estruturais | `--radius-sm` | `4px` | Campos de formulário, caixa de busca, fichas de especificação, painéis de modal/dialog. |
| Contêineres sutis | `--radius-md` | `8px` | Cards individuais no `/catalogo` (com borda `1px` nítida e zero sombra exagerada). |
| Gatilhos táteis | `--radius-pill` | `999px` | Botões primários/secundários, pills de filtro, chips de armazenamento e badges de condição. |

---

## 7. Direção de Fotografia e Iluminação do Modelo 3D

### 7.1 Diagnóstico Real do Asset 3D (`iphone_15_pro.glb`)
A inspeção binária direta do arquivo `iphone_15_pro.glb` (9,88 MB, glTF 2.0, 64.229 triângulos, 89 meshes, 37 materiais PBR) revelou que se trata de um **iPhone 15 Pro na cor Titânio Preto (Black Titanium)**:
- Moldura metálica escovada escura (`eShKpuMNVJTRrgg` + textura `tex_6.jpg`).
- Vidro traseiro fosco grafite muito escuro (`oZRkkORNzkufnGD` + `yhcAXNGcJWCqtIS`, albedo linear `~0.08`).
- Tela OLED emissiva escura com textura de onda de titânio prateado (`pIJKfZsazmcpEiU`, `KHR_materials_emissive_strength: 2`, orientada para `-Z`).
- Módulo de câmera tripla e anéis metálicos orientados para `+Z`.

### 7.2 Direção de Luz de Estúdio 3D
Como o aparelho é **Titânio Preto** sobre fundo escuro `#090B0F`, a legibilidade de silhueta e luxo material depende 100% de **iluminação de estúdio físico-realista (IBL/PMREM)**:
- **Ciclorama de fundo:** Gradiente radial extremamente sutil centralizado atrás do iPhone (`#151C28` → `#090B0F`), apenas o suficiente para separar a silhueta escura do fundo sem jamais parecer "efeito neon".
- **Environment Procedural (`<Environment>` + `<Lightformer>`):**
  1. *Key Softbox Superior-Esquerdo:* Retângulo largo branco-frio (`#F0F4FF`, intensidade `2.4`) criando um reflexo longo e limpo no vidro da tela e nos chanfros superiores do titânio.
  2. *Rim Light Lateral Direito:* Faixa estreita vertical branco-prata (`#FFFFFF`, intensidade `3.2`) esculpindo a borda de titânio e os botões laterais.
  3. *Accent Rim Inferior-Esquerdo:* Faixa estreita fria calibrada no azul da marca (`--brand-blue-rim`, intensidade `1.1`) beijando sutilmente a aresta oposta — integrando o produto à identidade da LB CONNECT com discrição cinematográfica.
  4. *Lens Catchlight:* Ponto suave dedicado para dar brilho especular realista nas três lentes de safira quando o aparelho gira para a traseira no scroll.

### 7.3 Direção de Fotografia Institucional e de Catálogo
- **Fotos de Produtos (Catálogo):** Fundo neutro contínuo (`#ECEFF4` ou `#F6F7F9`), iluminação difusa sem sombras duras de flash, enquadramento consistente (frente + traseira + detalhe de câmeras quando disponível). Nunca misturar fotos de estúdio com fotos amadoras sem tratamento cromático coerente.
- **Fotos da Loja e Assistência (quando fornecidas):** Enquadramento arquitetônico, luz natural ou quente-neutra balanceada, foco no atendimento humano e no ambiente real da Av. Assis Brasil, 3982 — reveladas com cortina editorial `[data-clip]`.
- **Regra de ausência:** Enquanto fotografias reais da loja/estoque não forem fornecidas, utilizar apenas composições tipográficas/arquitetônicas autênticas ou renders derivados do próprio `iphone_15_pro.glb`, sem jamais usar fotos genéricas de banco de imagem com pessoas sorrindo segurando celulares falsos.

---

## 8. Composição Detalhada das Páginas

### 8.1 Página Inicial (`/`) — Arquitetura em 8 Atos

#### Ato 01 — Hero 3D (`#090B0F`, `data-nav="light"`)
*Referência estrutural:* Fusão do palco em camadas do **Sushi Kaisō** (`hero-stage` + `hero-foot`), da escala tipográfica do **Brasa** e da sobriedade da **Varisa**.
- **Estrutura Desktop (`175svh` container com palco `100svh` `position: sticky`):**
  - **Faixa superior (Kicker mono):** Esquerda: `LB CONNECT · PORTO ALEGRE` | Direita: `DESDE 2019 · AV. ASSIS BRASIL, 3982`.
  - **Palco Central (3 planos de profundidade):**
    - Plano 1 (fundo): Tipografia monumental dividida em duas linhas: **`SUA PRÓXIMA`** (alinhada acima/esquerda) e **`CONQUISTA.`** (alinhada abaixo/direita, com ponto final em `--brand-blue-on-dark`).
    - Plano 2 (protagonista, centro): **iPhone 15 Pro 3D** em perspectiva 3/4 cinematográfica, sobrepondo sutilmente o centro da tipografia.
    - Plano 3 (scroll 35%–90%): Ao girar o aparelho da frente para a traseira (revelando as câmeras), a tipografia monumental recua com suavidade e 3 micro-indicadores editoriais à margem direita/esquerda pontuam: `01 · Novos & Seminovos`, `02 · Curadoria & Procedência`, `03 · Assistência Especializada`.
  - **Rodapé da Primeira Dobra (`.hero-foot`):**
    - Esquerda: Lead objetivo em 2 linhas (*"iPhones novos, seminovos selecionados e assistência técnica com atendimento exclusivo em Porto Alegre."*).
    - Direita: **CTA Primário** (`Explorar catálogo →` em pill `--brand-blue-action`) + **CTA Secundário** (`Conhecer a loja` em pill ghost hairline claro).
- **Estrutura Mobile (`< 960px`):** Sem `sticky` longo. Fluxo vertical compacto: Kicker curto → Headline 2 linhas (`clamp(2.6rem, 11vw, 4rem)`) → Palco 3D portrait (`42svh` a `46svh`) com câmera calibrada → Lead → Botões em pilha ou par equilibrado.

#### Ato 02 — Manifesto / Desde 2019 (`#F6F7F9`, `data-nav="dark"`)
*Referência:* `Manifesto` da **Varisa** + `Editorial` do **Sushi Kaisō**.
- **Topo:** Eyebrow `02 · MANIFESTO` + declaração de posicionamento em escala grande (`[data-words]` acendendo palavra por palavra no scroll): *"Proporcionando conquistas desde 2019. Unimos curadoria rigorosa, transparência real e atendimento pessoal em cada aparelho Apple que entregamos."*
- **Corpo Assimétrico (2 colunas `0.9fr / 1.1fr`):**
  - Esquerda: Moldura editorial sharp (`0px`, `[data-clip]`) — foto real da loja/experiência (ou composição editorial arquitetônica com o marco `2019` até entrega das fotos reais).
  - Direita: Bloco cronológico conciso (`2019 — Porto Alegre`), texto editorial curto (máx. 2 parágrafos) e lista de 3 compromissos separados por hairlines `1px` (sem ícones genéricos), encerrando com `text-link` (`Nossa história →` para `/sobre`).

#### Ato 03 — Produtos em Destaque (`#ECEFF4`, `data-nav="dark"`)
*Referência:* `ProceduresIndex` da **Varisa** + vitrine editorial interativa (zero cards de loja virtual!).
- **Cabeçalho:** Eyebrow `03 · CURADORIA` + H2 `Aparelhos em` *`destaque.`* + link direito `Ver catálogo completo →` (`/catalogo`).
- **Composição Desktop (Índice Editorial + Palco Visual Sticky):**
  - **Coluna Esquerda (58%):** Linhas horizontais amplas separadas por hairlines `1px`. Cada linha exibe índice (`01`, `02`, `03`...), nome do modelo em `Space Grotesk`, tags discretas de condição (`Novo` / `Seminovo`), opções de armazenamento em `JetBrains Mono`, preço (somente se fornecido) e seta para `/catalogo/[slug]`.
  - **Coluna Direita (42%, `position: sticky`):** Palco fotográfico limpo (`aspect-ratio: 4/5`, fundo `#FFFFFF`, raio `0px`) que realiza crossfade sutil para a imagem e micro-swatches de cor do aparelho sob o cursor/foco!
  - **Fallback Mobile:** Empilhamento editorial limpo com miniatura de estúdio integrada à linha e toque direto para a página do aparelho.
  - **Regra de Veracidade:** Populado exclusivamente por `src/data/catalog.ts` (`featured: true`). Nunca inventar estoque, cores ou preços não fornecidos pela LB CONNECT.

#### Ato 04 — Experiência LB CONNECT (`#F6F7F9`, `data-nav="dark"`)
*Referência:* `ExperienceMethod` da **Varisa**.
- **Layout 2 Colunas (`0.85fr / 1.15fr`):**
  - **Esquerda (Sticky no desktop):** Eyebrow `04 · EXPERIÊNCIA`, H2 `Do primeiro contato à` *`conquista.`*, breve introdução e **trilha vertical de progresso** (`scaleY` via ScrollTrigger) com os 5 capítulos sincronizados:
    1. `01` — **Atendimento exclusivo** (consultoria individual sem pressa, ajudando a escolher o modelo e capacidade ideais).
    2. `02` — **Novos e seminovos** (opções lacradas e seminovos rigorosamente selecionados).
    3. `03` — **Procedência e confiança** (transparência total em cada etapa desde 2019).
    4. `04` — **Assistência técnica** (suporte especializado na própria estrutura da marca).
    5. `05` — **Compra personalizada** (atendimento direto presencial ou pelo WhatsApp, do jeito do cliente).
  - **Direita:** 5 blocos editoriais generosos separados por hairlines e respiro vertical, cada um com numeração mono `01 / 05`, título forte e descrição objetiva de 2–3 linhas (com fotografia editorial quando fornecida).

#### Ato 05 — Universo Apple (`#090B0F`, `data-nav="light"`)
- Transição de contraste de volta ao escuro arquitetônico.
- **Cabeçalho:** Eyebrow `05 · ECOSSISTEMA` + H2 `O universo Apple,` *`sob medida.`*
- **Composição Modular de Estúdio:** Grade assimétrica com hairlines sutis (`--line-light`) e painéis em `#11151C` apresentando as linhas **realmente comercializadas** pela LB CONNECT (a partir de `src/data/ecosystem.ts`):
  - Bloco protagonista sempre ativo: **iPhones (Novos e Seminovos)**.
  - Blocos adicionais (ex.: Acessórios, Apple Watch, iPad, Mac, AirPods) **renderizados estritamente conforme confirmação comercial real** — se o cliente confirmar que comercializa sob encomenda ou pronta entrega, cada bloco abre filtro correspondente ou consulta direta no WhatsApp.

#### Ato 06 — Assistência Técnica (`#11151C`, `data-nav="light"`)
- Continuidade no universo escuro com leve elevação tonal (`#11151C`) separada por hairline `1px`.
- **Composição (2 colunas `1fr / 1fr`):**
  - Esquerda: Eyebrow `06 · ASSISTÊNCIA TÉCNICA`, H2 `Cuidado técnico para manter seu Apple` *`impecável.`*, explicação direta sobre o atendimento técnico da LB CONNECT e lista limpa de pontos de atendimento (avaliação clara, acompanhamento transparente, atendimento na loja física da Av. Assis Brasil, 3982).
  - Direita: Painel arquitetônico minimalista com desenho vetorial técnico de precisão (`[data-draw]` SVG ou fotografia real de bancada quando fornecida) + bloco de conversão objetivo: **CTA Primário** `Solicitar atendimento no WhatsApp →` + **Link secundário** `Saiba mais sobre a assistência →` (`/assistencia`).

#### Ato 07 — Sobre a Loja & Localização (`#F6F7F9`, `data-nav="dark"`)
*Referência:* `LocationCta` da **Varisa**.
- **Composição (2 colunas `0.95fr / 1.05fr`):**
  - Esquerda: Eyebrow `07 · PORTO ALEGRE`, H2 `Visite a` *`LB CONNECT.`*, lista de definição (`<dl>`) com hairlines:
    - **Endereço:** Avenida Assis Brasil, 3982 — Porto Alegre, RS
    - **Trajetória:** Atendimento personalizado desde 2019
    - **Horários / Contato / Instagram:** Exibidos automaticamente assim que configurados em `src/config/brand.ts` (sem nunca exibir placeholder falso).
    - **Ações:** Botão primário `Traçar rota no Google Maps ↗` + Botão secundário `Falar no WhatsApp →`.
  - Direita: Moldura editorial sharp (`0px`, `[data-clip]`) exibindo fachada/interior real da loja (ou composição tipográfica de endereço/coordenadas até entrega da foto) com botão **`Carregar mapa interativo`** — o `<iframe>` do Google Maps só é montado sob clique, preservando 100% da performance inicial.

#### Ato 08 — Footer Monumental (`#090B0F`, `data-nav="light"`)
*Referência:* Fusão dos footers de **Sushi Kaisō**, **Brasa** e **Varisa**.
- **Topo:** Convite editorial (*"Pronto para a sua próxima conquista?"* + CTA `Consultar iPhones →`) + 3 colunas alinhadas: **Navegação** (`Início`, `Catálogo`, `Assistência`, `Sobre`, `Localização`), **Loja Física** (Av. Assis Brasil, 3982 · Porto Alegre, RS + horários/WhatsApp quando configurados) e **Canais** (Instagram quando configurado + WhatsApp).
- **Centro Monumental:** Wordmark **`LB CONNECT`** (ou logo em escala arquitetônica) ocupando toda a largura do container (`clamp(3.2rem, 13.5vw, 13.5rem)`), com letras mascaradas entrando em stagger suave no scroll.
- **Rodapé Inferior:** `© 2019–{ano} LB CONNECT · Porto Alegre, RS`, **Toggle de Movimento (`Reduzir animações`)**, e links legais (`Privacidade`, `Termos`).

---

### 8.2 Página do Catálogo (`/catalogo`)
- **Hero Compacto da Página (`#090B0F`, `data-nav="light"`):** Eyebrow `CATÁLOGO LB CONNECT`, H1 `Encontre o seu` *`iPhone.`*, breve subtítulo sobre novos e seminovos com consulta direta.
- **Barra de Filtros Sticky (`#F6F7F9`, `data-nav="dark"`):**
  - Filtros horizontais limpos (scroll horizontal sem scrollbar no mobile):
    - **Condição:** `Todos` · `Novos` · `Seminovos`
    - **Linha / Modelo:** Gerada dinamicamente apenas a partir dos modelos reais cadastrados em `src/data/catalog.ts`.
    - **Armazenamento:** Gerado dinamicamente (ex.: `128 GB`, `256 GB`, `512 GB`, `1 TB`).
    - **Busca:** Campo limpo com normalização de acentos e contador acessível `role="status"`.
- **Grade Editorial de Produtos (não-Shopify):**
  - 3 colunas no desktop (`>= 1200px`), 2 no tablet (`>= 720px`), 1 no mobile.
  - Cada item tem fundo `#FFFFFF`, borda hairline `1px solid var(--line-dark)`, raio `8px`, foto centralizada em palco `#ECEFF4` (`aspect-ratio: 4/5`), tag superior de condição (`Novo` ou `Seminovo`), micro-swatches reais das cores cadastradas, nome do modelo em `Space Grotesk`, capacidades em `JetBrains Mono`, preço/disponibilidade (somente se informados; senão `Valor sob consulta`), link para `/catalogo/[slug]` e botão secundário direto para consulta no WhatsApp.
- **Estado Vazio (filtro sem resultado):** Mensagem clara + botão `Limpar filtros` + botão de consulta direta no WhatsApp (*"Procura um modelo específico? Consulte nossa equipe."*).

### 8.3 Página de Detalhe do Produto (`/catalogo/[slug]`)
- **Breadcrumb discreto:** `Catálogo / {Linha} / {Modelo}`.
- **Layout 2 Colunas (`1.05fr / 0.95fr`):**
  - **Esquerda:** Galeria de imagens de alta definição (imagem principal em palco `#ECEFF4` + miniaturas clicáveis + indicador de ângulo). Troca de cor atualiza automaticamente a galeria para as fotos daquela cor quando disponíveis.
  - **Direita (Sticky no desktop):**
    - Tag de condição (`Novo` / `Seminovo`) + badge de disponibilidade (quando fornecido).
    - Nome do modelo (`H1`) + resumo editorial objetivo.
    - Seletor tátil de **Armazenamento** (chips mono) e **Cor** (swatches com rótulo acessível).
    - Preço (quando fornecido) ou nota clara *"Consulte condições e disponibilidade atualizadas pelo WhatsApp"*.
    - **Bloco de Especificações & Garantia** em `<dl>` com hairlines (apenas informações comerciais reais fornecidas).
    - **CTA Primário:** `Consultar pelo WhatsApp →` (gera link `wa.me` com mensagem estruturada contendo modelo + armazenamento + cor + condição + link da página).
    - **CTA Secundário:** `Compartilhar aparelho` (Web Share API no mobile / copiar link com confirmação sutil no desktop).

### 8.4 Páginas Institucionais Complementares (`/assistencia`, `/sobre`, `/privacidade`, `/termos`)
- Seguem o mesmo sistema de abertura escura compacta (`data-nav="light"`) seguida de conteúdo editorial claro (`#F6F7F9`, `data-nav="dark"`), com hairlines, tipografia hierárquica e conversão limpa.

---

## 9. Sistema de Navegação (Navbar & Menu)

*Inspiração direta:* Polaridade dinâmica `[data-nav]` e hide/reveal do **Sushi Kaisō** + estrutura desktop minimalista com compactação elegante e cortina vertical da **Varisa** + acessibilidade e prefetch do **Brasa**.

### 9.1 Comportamento da Navbar
1. **No topo (Hero escuro, `scrollY <= 60`):** Completamente transparente, texto claro (`nav-light`), logo oficial à esquerda, links minimalistas ao centro/direita e CTA pill à direita.
2. **Ao rolar (`scrollY > 60`):** Entra no estado `is-compact` — padding vertical reduz (`20px → 13px`), ganha fundo translúcido de alta legibilidade (`rgba(9, 11, 15, 0.84)` em `nav-light` ou `rgba(246, 247, 249, 0.88)` em `nav-dark`), hairline inferior `1px` e `backdrop-filter: blur(12px)` **apenas no desktop** (`>= 961px`) para preservar GPU mobile.
3. **Polaridade automática (`light` ↔ `dark`):** Detectada via posições cacheadas de `[data-nav]` (recalculadas apenas em resize de largura e troca de rota — zero `getBoundingClientRect` no scroll!).
4. **Auto-hide inteligente:** Esconde suavemente (`translateY(-105%)`) ao rolar para baixo (`y > lastY + 12` após `y > 80`), e reaparece imediatamente ao rolar para cima (`y < lastY - 8`) ou ao focar via teclado (`:focus-within`).
5. **Itens da Navegação Desktop (`>= 1024px`):**
   - `Início` (`/`)
   - `Catálogo` (`/catalogo`)
   - `Assistência` (`/assistencia`)
   - `Sobre` (`/sobre`)
   - `Localização` (`/#localizacao`)
   - **CTA de Destaque:** `Consultar iPhones` (pill `--brand-blue-action`; direciona para `/catalogo` na Home/páginas institucionais, ou para WhatsApp direto quando o usuário já está dentro de `/catalogo`!).
6. **Indicador ativo:** Hairline inferior de `1.5px` sob o item `aria-current="page"` (sutil, sem fundo chamativo).

### 9.2 Menu Mobile & Fullscreen (`< 1024px`)
- Na barra mobile: **Logo oficial** à esquerda + CTA compacto `Catálogo` + botão **`Menu`** com ícone de 2 linhas finas que se transformam em `X`.
- Ao abrir: Cortina arquitetônica escura (`#090B0F`) revelada via `clipPath: inset(0% 0% 100% 0%) → inset(0% 0% 0% 0%)`, exibindo os 5 links em escala grande numerada (`01 Início` … `05 Localização`) com entrada mascarada (`yPercent: 110 → 0`), rodapé com endereço (`Av. Assis Brasil, 3982 — Porto Alegre, RS`), CTA direto para WhatsApp e link do Instagram (quando configurado).
- Acessibilidade: `role="dialog"`, `aria-modal="true"`, `inert={!open}`, fechamento por `Escape`, trava de scroll ref-counted e `data-lenis-prevent`.

---

## 10. Estilo de Botões, Links e Componentes Interativos

### 10.1 Hierarquia de Botões
| Variante | Visual | Hover (Desktop) | Uso |
|---|---|---|---|
| **Primário (`.btn-primary`)** | Pill (`999px`), fundo `--brand-blue-action` (`#0870B2`), texto `#FFFFFF`, `min-height: 48px`, padding `0 26px`, `DM Sans 600`. | `--brand-blue-hover` (`#065C94`), `translateY(-1.5px)`, seta interna desliza `+4px`. | Ação principal da dobra (1 por seção). |
| **Secundário Claro (`.btn-light`)** | Pill, fundo `#FFFFFF`, texto `#0D1117`. | Fundo `#ECEFF4`, `translateY(-1.5px)`. | Ação alternativa de alto contraste sobre `#090B0F`. |
| **Ghost / Outline (`.btn-ghost`)** | Pill, fundo transparente, borda `1px solid currentColor`. | Preenchimento sutil (`rgba` 8%) e borda cheia. | Ação secundária (`Conhecer a loja`, `Compartilhar`). |
| **Link Editorial (`.text-link`)** | Sem pill; texto `DM Sans 600`, borda inferior `1.5px solid currentColor`, seta direita. | `gap` expande de `8px → 13px`, cor migra para `--brand-blue-action` (claro) / `--brand-blue-on-dark` (escuro). | Navegação contextual (`Ver catálogo completo →`). |

### 10.2 Estados Obrigatórios em Todos os Controles
- **Focus Visible:** `outline: 2px solid var(--brand-blue); outline-offset: 4px;` (contraste `3.81:1` no claro e `4.82:1` no escuro — aprovado em WCAG 2.1 AA para indicadores não-textuais `>= 3:1`).
- **Active (Tap):** `transform: scale(0.98)` instantâneo para resposta tátil.
- **Touch Ergonomics (`@media (hover: none)`):** Todos os `:hover` com `transform` são neutralizados em telas touch para evitar estados "presos" após o toque.
- **Alvos de toque:** Altura mínima `44px` em botões, links de menu, filtros e inputs (`font-size: 16px` em inputs mobile para evitar auto-zoom no iOS Safari).

---

## 11. Diretrizes de Motion Design (Resumo Visual)

*(A especificação técnica completa está em [`motion.md`](./motion.md).)*
- **Personalidade do movimento:** **Preciso, contínuo e silencioso** — como o deslizar de alumínio anodizado ou a abertura de uma lente mecânica. Zero quiques cartunescos (`bounce`/`elastic` exagerados).
- **Curvas oficiais:**
  - `lb-ease`: `cubic-bezier(0.22, 1, 0.36, 1)` (entradas, reveals e UI).
  - `lb-curtain`: `cubic-bezier(0.76, 0, 0.24, 1)` (cortinas de foto, menu e transição de rota).
- **Respeito absoluto a `prefers-reduced-motion`:** Todo conteúdo já nasce visível no HTML (SSR). Quando `reduced-motion` está ativo (via SO ou toggle no footer), animações de deslocamento, Lenis, cortina de rota, cursor e rotação automática 3D são desativados, exibindo a cena estática em estado final impecável.

---

## 12. Regras de Responsividade (Matriz de Viewports)

| Faixa | Dispositivos Alvo | Regras Específicas de Layout |
|---|---|---|
| **Mobile Compacto (`360px – 430px`)** | iPhone SE, iPhone 15 (`390px`), Android (`412px`) | Gutter `20px`. Navbar com logo + menu (sem texto redundante se apertar). Hero vertical sem `sticky` longo, palco 3D `42svh` com câmera afastada. Filtros do catálogo em faixa horizontal rolável. Inputs `16px`. |
| **Mobile Grande / Tablet (`431px – 1023px`)** | iPad Portrait (`768px`), tablets | Navbar colapsa links inline para o menu fullscreen. Grids assimétricos de 2 colunas viram 1 coluna fluida; catálogo em 2 colunas a partir de `720px`. `backdrop-filter` desligado na navbar para economizar GPU. |
| **Laptop & Desktop (`1024px – 1600px`)** | MacBook `1280px`, Desktop `1440px` | Experiência completa: Lenis ativo, Hero 3D sticky com transição Frente → Traseira no scroll, navbar desktop completa com 5 links + CTA, preview sticky nos Produtos em Destaque, trilha sticky na Experiência. |
| **Full HD & Ultrawide (`1920px – 2560px`)** | Monitores Wide / 4K | Conteúdo editorial ancorado em `--container-max: 1440px` com respiro lateral elegante (nunca esticar linhas de texto além de `62ch`). Palco 3D limitado por altura máxima (`max-height: 1080px`) mantendo enquadramento cinematográfico perfeito. |

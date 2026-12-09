# LB CONNECT — Planejamento de Motion Design e Experiência 3D (`motion.md`)

> **Status do documento:** Especificação completa de coreografia e engenharia de movimento (pré-implementação).  
> **Motor principal:** GSAP `3.15.1` (`ScrollTrigger`, `SplitText`, `CustomEase`, `@gsap/react`) + Lenis `1.3.30` (desktop-only) + Three.js / React Three Fiber v9 (Hero 3D).

---

## 1. Evidências Reais Auditadas nos Projetos de Referência

Todas as decisões abaixo derivam da leitura direta do código-fonte dos projetos existentes (nenhuma biblioteca foi atribuída sem verificação real):

| Capacidade | Sushi Kaisō (`ddd`) | Brasa (`novo`) | Varisa (`Varisa`) | Planetoño (`recr`) | Adotado na LB CONNECT |
|---|---|---|---|---|---|
| **GSAP + ScrollTrigger** | Sim (`3.15.1`, `useGSAP`) | Sim (`3.15.1`, `useGSAP`) | Sim (`3.15.1`, `useGSAP`) | Sim (`3.12.7`) | **Sim** (`3.15.1` + `@gsap/react`) |
| **SplitText / SplitType** | `gsap/SplitText` (`lines,chars`, `mask: "lines"`, `autoSplit: true`) | `gsap/SplitText` (`words,chars`) | `gsap/SplitText` (`lines`, `words` scrub) | `splitText.ts` manual | **`gsap/SplitText`** nativo (sem `split-type` extra) |
| **Smooth Scroll** | Lenis `1.3.30` apenas `(pointer: fine)` no ticker GSAP | Lenis `1.3.30` apenas `>=1024px` + `pointer: fine` | Lenis `1.3.30` apenas `>=1024px` + `pointer: fine` | Lenis `1.1.18` global | **Lenis desktop-only** (`>=1024px` + `pointer: fine`, `autoRaf: false` no ticker GSAP). **Nunca** com `ScrollSmoother`. |
| **Framer Motion / Motion** | Não | `motion 14.14.0` (apenas `whileTap` em 1 botão) | Não | Não | **Não** (GSAP + CSS evitam redundância de bundle) |
| **Preloader** | Reel + lâmina horizontal + 2 cortinas (`preloader.tsx`) | Pilha de ingredientes + cortina curva (`motion-system.tsx`) | Sem preloader bloqueante (Hero entra direto após `fonts.ready`) | Preloader aguardando 3D + Rive + timeout 6s | **Abertura ultrarrápida não-bloqueante** (Hero nasce com poster LCP imediato e coreografia limpa em `< 0.9s`, sem prender o usuário por 2 segundos!) |
| **Transição de Rota** | Portas `shoji` laterais + carimbo (`transition-provider.tsx`) | Cortina curva vertical + foco em `<main>` | Véu vertical único + monograma + prefetch no hover + foco em `<main>` | Single-page | **Cortina arquitetônica única** (padrão Varisa + Brasa: `#090B0F` + linha azul `#0A83CD`, prefetch hover, safety timer `3.5s`, foco em `<main>`) |
| **3D + ScrollTrigger** | Não | Não | Não | `ScrollTrigger.onUpdate(progress)` -> `world.updateOnScroll(progress)` sem re-render React | **Sim** — progresso mutável via ref (`ScrollTrigger.onUpdate`) -> `useFrame` com damping suave (`THREE.MathUtils.damp`) + pausa fora da tela |
| **Reduced Motion & Low Power** | Falha: `motionAllowed()` retorna `true` fixo | Toggle manual + `localStorage` (sem fallback OS no boot) | **Exemplar:** script anti-FOUC lendo SO + override manual + `isLowPower()` | Sem detecção formal | **Padrão Varisa completo** (SO `prefers-reduced-motion` por padrão + `MotionToggle` no footer + `isLowPower()`) |

---

## 2. Identidade Cinética da LB CONNECT

- **Metáfora de movimento:** *Engenharia ótica e metal usinado.* Movimentos suaves, silenciosos, com desaceleração longa e parada exata — sem oscilações elásticas exageradas (`elastic`/`bounce`) que diminuam a sofisticação do hardware.
- **Curvas oficiais (`src/lib/gsap.ts`):**
  - `lbEase`: `CustomEase.create("lbEase", "0.22,1,0.36,1")` — entradas de texto, reveals, microinterações e UI.
  - `lbCurtain`: `CustomEase.create("lbCurtain", "0.76,0,0.24,1")` — cortinas de fotografia (`[data-clip]`), menu fullscreen e transição de rota.
- **Tokens de duração (`motion` em `src/lib/gsap.ts`):**
  - `micro`: `0.28s` (hover, tap, troca de swatch, foco)
  - `ui`: `0.42s` (navbar, filtros, modais)
  - `route`: `0.46s` (entrada/saída da cortina entre páginas)
  - `reveal`: `0.85s` (títulos e blocos editoriais)
  - `curtain`: `1.05s` (revelação de fotografia + contra-zoom)
  - `staggerLine`: `0.065s` | `staggerChar`: `0.022s` | `staggerItem`: `0.055s`

---

## 3. Infraestrutura Global de Scroll e Performance

### 3.1 Lenis + GSAP Ticker Único (`src/components/motion/smooth-scroll.tsx`)
- **Desktop (`(min-width: 1024px) and (pointer: fine)`):**
  - Importação dinâmica `import("lenis")` apenas quando `motionEnabled()` é `true`.
  - Instância: `new Lenis({ duration: 1.1, smoothWheel: true, autoRaf: false, anchors: true })`.
  - Sincronização única: `lenis.on("scroll", ScrollTrigger.update)` + `gsap.ticker.add((t) => { if (!document.hidden) lenis.raf(t * 1000); })`.
  - `gsap.ticker.lagSmoothing(500, 33)` e `ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: "visibilitychange,DOMContentLoaded,load" })`.
- **Touch / Mobile (`(pointer: coarse)` ou `< 1024px`):**
  - **Lenis desligado** — preserva a inércia nativa do iOS Safari e Android Chrome.
  - Scroll lock ref-counted via evento customizado `lb:scroll-lock` (evita destravar scroll por engano quando menu e modal alternam).
- **Resize Inteligente (herdado de Sushi & Varisa):**
  - Só executa `ScrollTrigger.refresh()` e recalcula regiões `[data-nav]` quando `window.innerWidth !== lastW` (debounce `180ms`), ignorando a retração/expansão da barra de endereço mobile.

### 3.2 Motor Declarativo de Atributos (`data-*`)
Todos os elementos já nascem **visíveis no HTML SSR** (protegendo SEO, crawlers e `reduced-motion`). As animações são aplicadas progressivamente no cliente após `document.fonts.ready`:

| Atributo | Finalidade | Comportamento | Parâmetros | Tecnologia |
|---|---|---|---|---|
| `[data-split]` | Títulos de alto impacto (Hero e H1 internos) | Revelação de letras/linhas dentro de máscara (`mask: "lines"`, `autoSplit: true`), com compensação vertical `paddingBottom: 0.12em / marginBottom: -0.12em` para não cortar cedilha e acentos PT-BR. | `yPercent: 108 -> 0`, `stagger: 0.022s`, `duration: 0.85s`, `ease: "lbEase"`, `once: true` | GSAP `SplitText` + `ScrollTrigger` |
| `[data-lines]` | Títulos H2 de seções editoriais | Revelação de linhas mascaradas limpas e serenas (menos ruidoso que letra por letra em títulos longos). | `yPercent: 108 -> 0`, `stagger: 0.065s`, `duration: 0.85s`, `ease: "lbEase"`, `start: "top 88%"`, `once: true` | GSAP `SplitText` + `ScrollTrigger` |
| `[data-words]` | Manifesto / Declaração de marca (Seção 02) | Palavras acendem progressivamente conforme o usuário lê com o scroll. | `opacity: 0.16 -> 1`, `stagger: 0.08`, `ease: "none"`, `start: "top 82%"`, `end: "bottom 50%"`, `scrub: isTouch ? true : 0.5` | GSAP `SplitText` + `ScrollTrigger` |
| `[data-reveal]` | Blocos de texto, listas, CTAs e metadados | Subida contida com fade suave. Valor opcional no atributo define delay em segundos (`data-reveal="0.1"`). | `y: isTouch ? 22 : 38`, `autoAlpha: 0 -> 1`, `duration: 0.8s`, `ease: "lbEase"`, `clearProps: "transform,opacity,visibility"`, `once: true` | GSAP + `ScrollTrigger` |
| `[data-clip]` | Fotografias da loja, espaço e produtos editoriais | Cortina vertical revela a foto enquanto a imagem interna faz contra-zoom sutil. | Container `clipPath: inset(100% 0 0 0) -> inset(0% 0 0 0)` (`1.05s`, `lbCurtain`); `img` interno `scale: 1.14 -> 1` (`1.35s`, `power3.out`), `once: true` | GSAP Timeline + `ScrollTrigger` |
| `[data-parallax]` | Profundidade sutil entre elementos visuais | Deslocamento vertical contínuo no scroll. **Desativado automaticamente em `isLowPower()`**. | `y: +amt -> -amt` (`amt` reduzido a `50%` em touch), `scrub: true`, `start: "top bottom"`, `end: "bottom top"` | GSAP + `ScrollTrigger` |
| `[data-draw]` | Linhas vetoriais técnicas (Assistência / Divisores) | Desenho progressivo de traço SVG de precisão. | `strokeDashoffset: len -> 0`, `duration: 1.1s`, `ease: "power2.inOut"`, `once: true` | GSAP + `ScrollTrigger` |

---

## 4. Coreografia Detalhada por Componente e Seção

### 4.1 Entrada Inicial, Preloader & Hero (`src/components/motion/preloader.tsx` + `src/components/home/hero.tsx`)
- **Finalidade:** Abertura cinematográfica na primeira entrada ou F5, permitindo ler o título monumental antes da entrada triunfal do iPhone 3D aos `2.0s` (totalmente desativada em `prefers-reduced-motion`).
- **Sequência de Entrada (0.0s → 2.3s no F5 / primeira visita):**
  1. `0.00s → 1.25s`: **Preloader** ultra-clean em preto puro (`#0A0A0A`) com o **iPhone 15 Pro em tamanho real** no centro (sem elementos em volta) e apenas uma **barra de progresso discreta na base** (`LB CONNECT` + `00% → 100%`). O iPhone entra de frente (OLED) e executa um **giro 3D real (`rotateY: 0° → 180°`)** revelando as costas com o módulo triplo de câmeras.
  2. `1.30s → 1.95s`: A barra inferior desaparece, as portas pretas (topo + base) abrem revelando o Hero branco (`#FFFFFF`) e a headline `SUA PRÓXIMA CONQUISTA.`, enquanto o iPhone — **já de costas e no tamanho real** — alinha suavemente com o palco da Home sem nenhum pulo.
  3. `~1.95s`: Crossfade invisível para o **iPhone 15 Pro 3D interativo** em WebGL (iniciando exatamente de costas, girável 360° por mouse ou touch, rodando Costas → Frente OLED no scroll e descendo entre as seções).
  4. **Interação 360° (Mouse + Touch):** O usuário pode clicar/arrastar com o mouse ou deslizar com o dedo no iPhone para girá-lo livremente em 360° com inércia física suave (`touch-action: pan-y` preserva o scroll vertical no celular).
  5. **Cursor PC (`src/components/motion/editorial-cursor.tsx`):** Motor dedicado em `requestAnimationFrame` + `translate3d` (padrão Brasa) em Top Layer (`popover="manual"`), com ponto de alto contraste adaptável em branco e preto e anel azul no hover de elementos interativos e do palco 3D.

### 4.2 Modelo 3D do iPhone 15 Pro — Coreografia de Scroll e Interação (`src/components/three/*`)
- **Finalidade:** Transformar o iPhone 15 Pro Black Titanium em protagonista narrativo real, revelando a tela OLED, o chanfro em titânio escovado e o módulo de câmera tripla conforme o scroll.
- **Referencial verificado do GLB:** Tela em `-Z` (`rotation.y = Math.PI`), traseira/câmeras em `+Z` (`rotation.y = 0`).
- **Desktop (`>= 1024px`, palco `position: sticky` dentro de container `175svh`):**
  - `ScrollTrigger` observa o container do Hero (`start: "top top"`, `end: "bottom bottom"`, `scrub: 0.75`) e escreve `progress ∈ [0, 1]` na ref compartilhada (zero re-render React).
  - **Estágio A — `progress 0.00 → 0.28` (Presença Frontal 3/4):**
    - iPhone inicia em `rotY = Math.PI * 0.84`, `rotX = 0.06`, `rotZ = -0.05`, `posX = 0`, `camZ = 0.42`.
    - Tipografia monumental se separa sutilmente (`hero-line-1: xPercent -9%`, `hero-line-2: xPercent +9%`, `opacity: 1 -> 0.18`), padrão herdado e refinado do **Sushi Kaisō**.
  - **Estágio B — `progress 0.28 → 0.70` (Perfil de Titânio → Traseira Triple-Camera):**
    - `rotY` interpola suavemente de `Math.PI * 0.84` → `Math.PI * 0.14` (rotação contínua de ~126° exibindo o perfil metálico chanfrado, os botões laterais e, por fim, a traseira 3/4 com as 3 lentes de safira brilhando sob o catchlight!).
    - `rotZ` corrige de `-0.05` → `+0.04`; câmera aproxima sutilmente (`camZ: 0.42 → 0.37`) destacando o acabamento do módulo de câmeras.
    - A luz de recorte azul (`--brand-blue-rim` `#0A83CD`) desloca levemente no eixo X, criando um varredura especular sutil na borda do titânio.
  - **Estágio C — `progress 0.70 → 1.00` (Acomodação Editorial & Saída):**
    - O aparelho desloca-se sutilmente para a esquerda (`posX: 0 → -0.025`) enquanto 3 micro-callouts editoriais entram à direita (`autoAlpha: 0 -> 1`, `y: 16 -> 0`, `stagger: 0.08`) introduzindo a transição do escuro `#090B0F` para o Manifesto claro `#F6F7F9`.
  - **Interação de Ponteiro (`pointer: fine`):**
    - `pointermove` passivo normaliza `nx, ny ∈ [-0.5, 0.5]`. Em `useFrame`, soma-se um micro-offset amortecido (`rotY += nx * 0.16`, `rotX += ny * 0.08`) via `THREE.MathUtils.damp(..., 4, delta)`. Nunca interfere no scroll vertical.
- **Mobile (`< 1024px`):**
  - Sem `sticky` de `175svh` (evita sensação de scroll "preso").
  - `ScrollTrigger` curto na própria seção Hero (`start: "top top"`, `end: "bottom top"`, `scrub: true` 1:1 com o dedo) rotaciona o aparelho de `rotY = Math.PI * 0.86` → `Math.PI * 0.22`, com câmera mais afastada (`camZ = 0.48`) para caber integralmente no quadro vertical sem cortar bordas.
  - Em `isLowPower()` ou `prefers-reduced-motion`: renderiza exclusivamente o poster WebP de estúdio em alta definição.

### 4.3 Navbar & Menu Fullscreen (`src/components/chrome/navbar.tsx`)
- **Finalidade:** Navegação sempre acessível, sem competir visualmente com o Hero 3D nem causar layout thrashing.
- **Polaridade e Compactação:**
  - Cache das coordenadas `top/bottom` de todas as seções `[data-nav]` (recalculado somente em troca de rota, `lb:refresh` e resize de largura).
  - `scrollY > 60`: aplica `.is-compact` (transição CSS `0.35s var(--ease-lb)` reduzindo padding vertical e aplicando superfície translúcida + hairline `1px`).
  - Auto-hide: esconde (`translateY(-105%)`, `0.42s`) ao rolar para baixo (`y > lastY + 12` após `80px`); revela imediatamente ao rolar para cima (`y < lastY - 8`) ou em `:focus-within`.
- **Abertura do Menu Fullscreen:**
  - GSAP Timeline: `clipPath: "inset(0% 0% 100% 0%)" -> "inset(0% 0% 0% 0%)"` (`0.72s`, `lbCurtain`).
  - Links mascarados `01..05`: `yPercent: 110 -> 0` (`stagger: 0.055s`, `0.72s`, `lbEase`, iniciando em `"-=0.38"`).
  - Rodapé do menu (endereço + WhatsApp + Instagram): `autoAlpha: 0 -> 1`, `y: 12 -> 0` (`0.45s`, `"-=0.45"`).
  - Fechamento: reverte `clipPath` para `inset(0% 0% 100% 0%)` em `0.48s` e oculta com `visibility: hidden` + `inert`.

### 4.4 Transições de Rota (`src/providers/transition-provider.tsx`)
- **Finalidade:** Continuidade editorial fluida entre `/`, `/catalogo`, `/catalogo/[slug]`, `/assistencia` e `/sobre`, sem flash branco do navegador.
- **Comportamento:**
  - `TransitionLink` dispara `router.prefetch(href)` no `onMouseEnter`.
  - No clique: cortina vertical limpa em preto puro (`#0A0A0A`) sobe (`yPercent: 100 → 0`, `lbCurtain`) exibindo a marca branca oficial, o **nome exato da página de destino** em `Chango` e uma **barra de progresso viva (`00% → 84% → 100%`)** em azul-para-branco.
  - Assim que a nova rota estabiliza (`scrollToTop()` + 2 frames), a barra conclui em `100%` e a cortina continua subindo suavemente (`yPercent: 0 → -100`), restaurando o foco acessível em `<main tabIndex={-1}>` e disparando `lb:route-in`.
  - Timeout de segurança (`3500ms`) garante que a tela jamais fique bloqueada em caso de queda de rede. Em `prefers-reduced-motion: reduce`, navega instantaneamente.

### 4.5 Seções da Home, Ondas & Viagem Contínua 3D
- **Ondas entre Seções e Páginas (`<WaveDivider />`):** Onda senoidal periódica C2 contínua (`200%` desktop, `280%` / `30px` mobile) deslizando horizontalmente no ritmo do scroll (`[data-wave-track]`, `xPercent: 0 ↔ -36`, `scrub: 0.65`) sem cortes nem costuras de 1px.
- **Viagem 3D Desktop (`Home3DTraveler`):** Um único `<Canvas>` fixo transparente (`z-index: 25`) acompanha âncoras `[data-stage-slot]` cacheadas sem ler layout em scroll handlers: desce fisicamente do Hero -> atravessa a onda e o Marquee -> pousa no Manifesto -> recolhe suavemente sobre os 4 cards de Destaques -> pousa no centro dos anéis SVG pretos de Experiência (Anatomy) -> desliza para Assistência Técnica -> finaliza inclinado no Final CTA -> pausa GPU (`frameloop="never"`) no Footer.
- **02. Manifesto:** `[data-words]` scrub na declaração principal + palco 3D vivo (desktop) ou recortes transparentes flutuantes sem fundo com `[data-parallax]` (mobile/fallback).
- **03. Produtos em Destaque (Brasa + Sushi Deck):** 4 cards brancos limpos sobre `#F5F5F7` com recortes transparentes flutuantes (zero fundo cinza interno), zoom + inclinação suave no hover e botão circular que alterna para azul verificado.
- **04. Experiência LB CONNECT (Preto Puro `#0A0A0A` com Fios e Setas no Scroll):** 4 fios curvos SVG (`#38A8F5`) com pontas de seta brancas e pinos desenhados progressivamente no scroll (`strokeDashoffset`, `scrub: 0.6`) ligando cada um dos 4 diferenciais (`c1..c4`) diretamente ao iPhone 3D/recorte central.
- **05. Universo Apple (Sushi Kaiten):** 4 discos brancos limpos conectados por onda SVG desenhada no scroll.
- **06. Assistência Técnica (Brasa Split):** Traço pontilhado `[data-draw]` + iPhone 3D / recorte de perfil flutuando sem fundo + 3 etapas limpas.
- **07. Localização:** Cartão escuro arredondado com Google Maps carregado exclusivamente sob clique.
- **08. Final CTA & Footer Monumental:** Headline monumental `Chango` + wordmark **`LB CONNECT`** com entrada mascarada (`trigger: footer`, `start: "top 92%"`) e elevação individual de letras no hover.

### 4.6 Catálogo (`/catalogo` e `/catalogo/[slug]`)
- **Filtros:** Troca de condição/linha/armazenamento com resposta imediata (`< 16ms`) sincronizada com a URL.
- **Cards limpos no `/catalogo`:** Recortes transparentes flutuantes sem fundo interno com elevação `scale(1.06) rotate(-3deg)` no hover.
- **Detalhe `/catalogo/[slug]`:** Visualizador 3D interativo (`Device3DViewer`, code-splitting `next/dynamic`) com rotação livre 360° por mouse ou toque com inércia física, presets rápidos (`Costas`, `Perfil`, `Frente`) e **troca de cor PBR em tempo real** (Titânio Preto, Natural, Azul, Branco) com interpolação suave nos materiais do chassi e vidro traseiro. Fallback transparente estático em `reduced-motion` / low-power.

### 4.7 Cursor PC Top Layer (`src/components/motion/editorial-cursor.tsx`)
- **Condições:** Ativo em `(pointer: fine) and (hover: hover)` quando `motionEnabled()` é `true` (sem bloqueio por `isLowPower()`).
- **Tecnologia (padrão Brasa):** Elemento com `popover="manual"` promovido na Top Layer (`z-index: 9999`), rastreamento suave em `requestAnimationFrame` + `translate3d` (zero dependência de GSAP).
- **Estados:** Ponto de alto contraste (`14px`) com borda invertida visível em branco e preto → anel azul translúcido (`34px`) sobre links, botões, cards e o palco 3D interativo (`[data-interactive-3d]`).

---

## 5. Adaptação Mobile, Low-Power e `prefers-reduced-motion`

| Cenário | Lenis | Hero 3D | Parallax `[data-parallax]` | Cursor | Transição de Rota | Text Reveals |
|---|---|---|---|---|---|---|
| **Desktop padrão** | Ativo | Completo (sticky + rotação + pointer damping) | Ativo | Ativo | Cortina completa | `SplitText` + scrub |
| **Mobile padrão (`pointer: coarse`)** | Desligado (scroll nativo) | Compacto sem sticky (`scrub: true`, DPR `<= 1.5`) | Reduzido 50% | Desligado | Cortina rápida | `SplitText` + `scrub: true` |
| **Low Power (`saveData` ou `<= 4` cores mobile)** | Desligado | Poster WebP estático (0 KB WebGL) | Desligado | Desligado | Cortina simples | Fade leve |
| **`prefers-reduced-motion: reduce` ou Toggle OFF** | Desligado | Poster WebP estático | Desligado | Desligado | Navegação imediata (`router.push`) | Conteúdo 100% visível imediatamente |

- **Script Anti-FOUC (`motionBootScript` no `<head>` / início do `<body>`):** Lê `localStorage("lb:motion")` ou, na ausência, `window.matchMedia("(prefers-reduced-motion: reduce)").matches`, aplicando `data-motion="reduce" | "full"` no `<html>` antes da primeira pintura.
- **Regra CSS de segurança:** Em `html[data-motion="reduce"]`, durações CSS caem para `0.01ms` e overlays decorativos (`.route-veil`, `.cursor`) ficam `display: none !important`.

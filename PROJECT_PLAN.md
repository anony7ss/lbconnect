# LB CONNECT — Plano Mestre de Execução e Qualidade (`PROJECT_PLAN.md`)

> **Projeto:** Site Institucional Premium + Catálogo Editorial — **LB CONNECT**  
> **Slogan:** *Proporcionando conquistas desde 2019.*  
> **Localização:** Avenida Assis Brasil, 3982 — Porto Alegre, RS  
> **Fase atual:** Implementação v2 concluída (Preto & Branco ultra-clean + fontes `Chango` & `Bricolage Grotesque` do projeto Brasa + seções no estilo Sushi Kaisō & Brasa + cursor PC fluido + 3D real em WebGL) e em verificação final.

---

## 1. Escopo do Projeto

### 1.1 Dentro do Escopo (In-Scope)
- Experiência institucional premium de marca com direção visual autoral (`design.md`).
- Hero cinematográfico com **iPhone 15 Pro 3D real** (`iphone_15_pro.glb` otimizado), controlado por scroll e ponteiro no desktop, adaptado para mobile e com fallback WebP instantâneo para LCP/reduced-motion/low-power.
- Navegação adaptativa de alto padrão (transparente → compacta, polaridade `[data-nav]`, auto-hide/reveal, menu fullscreen com cortina GSAP e transições de rota).
- Motor de motion design com **GSAP 3.15** (`ScrollTrigger`, `SplitText`, `CustomEase`) + **Lenis** (desktop-only) + respeito integral a `prefers-reduced-motion`.
- **Página Inicial (`/`)** com as 8 seções planejadas: Hero 3D, Manifesto (Desde 2019), Produtos em Destaque, Experiência LB CONNECT, Universo Apple, Assistência Técnica, Sobre a Loja & Localização (Google Maps sob demanda) e Footer Monumental.
- **Catálogo de Produtos (`/catalogo`)** com filtros por modelo/linha, condição (`Novo` / `Seminovo`), armazenamento, busca normalizada, sincronização via URL e conversão direta pelo WhatsApp.
- **Páginas Individuais de Produto (`/catalogo/[slug]`)** com galeria, seleção de armazenamento/cor, condição, ficha comercial, preço/disponibilidade condicionais, compartilhamento nativo e link contextual de WhatsApp.
- **Páginas Institucionais:** `/assistencia`, `/sobre`, `/privacidade`, `/termos` (com créditos/licenças).
- SEO local (Porto Alegre), metadados dinâmicos, Open Graph, `sitemap.ts`, `robots.ts` e JSON-LD (`MobilePhoneStore` + `Product`).

### 1.2 Fora do Escopo (Out-of-Scope)
- Checkout de e-commerce, carrinho complexo, gateway de pagamento, cálculo de frete ou login de cliente (conversão ocorre diretamente pelo WhatsApp).
- Painel administrativo/CMS neste primeiro ciclo (os dados ficam isolados em `src/data/catalog.ts` e `src/config/brand.ts`, prontos para migração futura para CMS sem alterar a UI).
- Invenção de preços, estoque, avaliações ou fotos falsas.

---

## 2. Mapa de Páginas e Funcionalidades

| Rota | Papel Principal | Funcionalidades-Chave |
|---|---|---|
| `/` | Experiência de marca e conversão | Hero 3D interativo, Manifesto `[data-words]`, Produtos em destaque com preview sticky, Experiência 5 pilares com progresso vertical, Universo Apple modular, Assistência Técnica, Localização Av. Assis Brasil 3982 + Maps sob demanda, Footer Monumental. |
| `/catalogo` | Exploração e filtro de iPhones | Filtros por condição (`Novo`/`Seminovo`), linha/modelo e armazenamento; busca sem acentos; URL compartilhável; consulta direta por WhatsApp; estado vazio consultivo. |
| `/catalogo/[slug]` | Ficha individual e conversão | Galeria por cor, seletor de armazenamento/cor, badge de condição, preço/disponibilidade condicionais, botão WhatsApp com mensagem pré-montada + URL, botão Compartilhar (`navigator.share` / copiar link). |
| `/assistencia` | Captação para assistência técnica | Apresentação técnica do serviço, processo de diagnóstico/atendimento na loja física e CTA direto para WhatsApp. |
| `/sobre` | Credibilidade e presença física | História desde 2019, filosofia de atendimento exclusivo, endereço completo, rota Google Maps e canais oficiais. |
| `/privacidade` & `/termos` | Transparência legal | Políticas compatíveis com o funcionamento real do site + créditos/licenças (incl. CC-BY-4.0 do modelo 3D quando aplicável). |

---

## 3. Dependências Técnicas e Comerciais

### 3.1 Dependências Técnicas (a instalar somente após autorização)
- **Runtime:** `next@16.5.x`, `react@19.3.x`, `react-dom@19.3.x`, `gsap@^3.15.1`, `@gsap/react@^2.1.2`, `lenis@^1.3.30`, `three@^0.172.0`, `@react-three/fiber@^9.1.0`, `@react-three/drei@^10.0.0`, `zod@^4.6.7`.
- **Dev & Qualidade:** `typescript`, `tailwindcss@^4.3.5`, `@tailwindcss/postcss`, `eslint`, `eslint-config-next`, `sharp`, `@fontsource/{chango,bricolage-grotesque}`, `@gltf-transform/{core,extensions,functions}`, `@playwright/test`, `@axe-core/playwright`.

### 3.2 Pendências Comerciais / Assets do Cliente (Pré-Lançamento)
| Item | Status Atual | Impacto se Pendente Durante Dev |
|---|---|---|
| **Modelo 3D iPhone 15 Pro (`iphone_15_pro.glb`)** | **Recebido e auditado** (9,88 MB, Titânio Preto, CC-BY-4.0) | Pronto para otimização em cópia derivada na Fase 1. |
| **Logo oficial LB CONNECT** | **Recebida em PNG `400×400` com fundo branco** (`#0A83CD` calibrado) | Solicitar versão **SVG vetorial / PNG transparente em alta resolução** (e versão branca p/ fundo escuro) para nitidez absoluta em Retina/4K. |
| **Número oficial do WhatsApp** | Pendente | Necessário para ativar links `wa.me` reais de conversão. |
| **Perfil oficial do Instagram (`@...`)** | Pendente | Necessário para links no Footer, Menu e JSON-LD. |
| **Horário de funcionamento** | Pendente | Exibido na seção Localização, Menu e Footer quando fornecido. |
| **Lista real de produtos do catálogo** | Pendente | Modelos, condições (`Novo`/`Seminovo`), armazenamentos, cores, fotos reais, preços (se quiser exibir) e disponibilidade. |
| **Escopo real do "Universo Apple"** | Pendente | Confirmar quais outros produtos Apple a loja realmente comercializa (acessórios, Watch, iPad, Mac, AirPods). |
| **Fotografias reais da loja / bancada** | Pendente | Para Manifesto, Assistência e Localização (Av. Assis Brasil, 3982). |
| **Link / embed oficial do Google Maps + domínio de produção** | Pendente | Para rota direta, mapa sob demanda, canonical e ativação de indexação SEO. |

---

## 4. Etapas e Ordem de Implementação

### Fase 0 — Alinhamento e Preparação de Assets
- Confirmação do planejamento e recebimento dos dados comerciais/assets pendentes (especialmente logo transparente/SVG, WhatsApp e catálogo inicial).
- Preservação do `iphone_15_pro.glb` original na raiz.

### Fase 1 — Fundação Next.js, Design Tokens, Fontes e Pipeline 3D
1. Inicializar projeto Next.js 16 + React 19 + TypeScript strict + Tailwind v4 + ESLint.
2. Configurar `next.config.ts` (AVIF/WebP, security headers), `src/app/styles/{tokens,base,components,motion,globals}.css` com todos os tokens de `design.md` (incluindo `#0A83CD`, `#0870B2`, `#065C94`, `#38A8F5`).
3. Executar `scripts/optimize-assets.mjs` para copiar fontes `.woff2` locais (`Space Grotesk`, `DM Sans`, `Instrument Serif`, `JetBrains Mono`) e configurar `next/font/local` em `layout.tsx`.
4. Executar `scripts/optimize-model.mjs` para gerar `public/models/iphone-15-pro.opt.glb` (`<= 2,0 MB`) e capturar o poster estático LCP (`public/images/hero/iphone-15-pro-poster.webp`).
5. Criar `src/config/brand.ts` (Zod), `src/types/catalog.ts`, `src/lib/metadata.ts` e `src/lib/catalog-utils.ts`.

### Fase 2 — Motor de Motion, Smooth Scroll, Navegação e Chrome Global
1. Implementar `src/lib/gsap.ts`, `motion-preference.tsx` (script anti-FOUC + `MotionToggle`), `smooth-scroll.tsx` (Lenis desktop + motor declarativo `[data-split]`, `[data-lines]`, `[data-words]`, `[data-reveal]`, `[data-clip]`, `[data-parallax]`, `[data-draw]`).
2. Implementar `transition-provider.tsx` (cortina arquitetônica + prefetch + foco em `<main>` + safety timer).
3. Implementar `navbar.tsx` (polaridade `[data-nav]`, estado `is-compact`, auto-hide/reveal, menu fullscreen numerado `01–05`), `brand-logo.tsx`, `theme-color.tsx`, `editorial-cursor.tsx` e `footer.tsx` (wordmark monumental `LB CONNECT`).

### Fase 3 — Hero 3D do iPhone 15 Pro (`/` Ato 01)
1. Implementar `studio-lights.tsx` (`<Environment>` + `<Lightformer>` calibrados para Titânio Preto + rim `#0A83CD`).
2. Implementar `iphone-model.tsx` e `iphone-canvas.tsx` (R3F v9 + Drei v10, rotação Frente `-Z` → Perfil → Traseira `+Z` controlada por ref do `ScrollTrigger`, damping de ponteiro, `frameloop` pausado fora da tela).
3. Implementar `iphone-stage-loader.tsx` (`next/dynamic` `ssr: false`, crossfade sobre o poster LCP, ErrorBoundary, fallback `reduced-motion` / `isLowPower` / sem WebGL2).
4. Integrar `src/components/home/hero.tsx` (palco sticky `175svh` desktop + layout vertical dedicado mobile).

### Fase 4 — Seções Editoriais da Home (`/` Atos 02 a 08)
1. Implementar `manifesto.tsx` (Desde 2019 + `[data-words]`).
2. Implementar `featured-devices.tsx` (índice editorial + palco fotográfico sticky desktop).
3. Implementar `experience-pillars.tsx` (coluna sticky + barra vertical scrubbed + 5 diferenciais).
4. Implementar `apple-universe.tsx` (modular condicional aos dados reais).
5. Implementar `technical-care.tsx` (assistência técnica + `[data-draw]` + CTA WhatsApp).
6. Implementar `store-location.tsx` (Av. Assis Brasil, 3982 + Google Maps sob demanda + rota).

### Fase 5 — Catálogo Editorial (`/catalogo` e `/catalogo/[slug]`)
1. Estruturar `src/data/catalog.ts` exclusivamente com os aparelhos e informações fornecidos.
2. Implementar `catalog-explorer.tsx` (filtros por condição, linha/modelo, armazenamento, busca normalizada, URL sync, estado vazio).
3. Implementar `/catalogo/[slug]` + `device-detail.tsx` + `share-button.tsx` + `generateStaticParams` + `generateMetadata` + JSON-LD de produto.

### Fase 6 — Páginas Institucionais, SEO e Polimento
1. Implementar `/assistencia`, `/sobre`, `/privacidade`, `/termos`, `not-found.tsx`, `error.tsx`.
2. Implementar `opengraph-image.tsx`, `robots.ts`, `sitemap.ts` e JSON-LD `MobilePhoneStore`.
3. Revisão fina de microinterações, contraste, alinhamento tipográfico e acabamento editorial em todas as rotas.

### Fase 7 — QA Automatizado, Acessibilidade e Performance
1. Rodar `npm run typecheck`, `npm run lint` e `npm run build` (conferir análise de chunks para garantir 3D isolado na Home).
2. Executar `scripts/verify-viewports.mjs` (Playwright + `axe-core`) e `tests/smoke.spec.ts` nos viewports `360`, `390`, `412`, `768`, `1024`, `1280`, `1440`, `1920` e `2560`.
3. Auditar Lighthouse local (Performance, Accessibility, Best Practices, SEO) em Desktop e Mobile, corrigindo qualquer gargalo antes da entrega.

---

## 5. Critérios de Qualidade e Checklist de Testes

### 5.1 Checklist Técnico Obrigatório
- [x] `tsc --noEmit` = 0 erros; `eslint` = 0 erros; `next build` = sucesso limpo.
- [x] Zero erros no console do navegador e zero `pageerror` em todas as rotas.
- [x] Zero overflow horizontal (`scrollWidth <= innerWidth`) em `360`, `390`, `412`, `768`, `1024`, `1280`, `1440`, `1920` e `2560px`.
- [x] Fontes locais `.woff2` carregadas e ativas (`Chango` + `Bricolage Grotesque`, sem requisição externa).
- [x] Modelo 3D otimizado (`1,94 MB`), poster transparente renderizado antes do WebGL, `frameloop` pausado no Footer, disposal limpo na troca de rota.
- [x] Bundle Three.js/R3F **ausente** nas rotas `/catalogo`, `/assistencia`, `/sobre`, `/privacidade` e `/termos` (carregado via `next/dynamic` `ssr: false` exclusivamente em `/` e no visualizador interativo de `/catalogo/[slug]`).
- [x] Google Maps `<iframe>` **não** carregado no carregamento inicial — monta apenas após clique.

### 5.2 Checklist Funcional e de Experiência
- [x] Preloader em tamanho real realiza giro 3D Frente → Costas + barra inferior limpa e entrega o iPhone 3D sem pulo na Home; Hero 3D gira 360° por mouse/touch e desce continuamente entre as seções no desktop.
- [x] Navbar alterna corretamente entre `light` e `dark`, entra no estado compacto, oculta ao descer e retorna ao subir; menu fullscreen abre/fecha com tecla `Escape` e trava scroll corretamente.
- [x] Transições verticais de rota com nome do destino e barra viva funcionam em cliques normais, botão voltar/avançar e abrem em nova aba com `Ctrl/Cmd+Click`.
- [x] Filtros do catálogo (condição, modelo, armazenamento, busca com/sem acentos) funcionam juntos, atualizam URL e tratam estado vazio.
- [x] Página `/catalogo/[slug]` gira o iPhone 3D em 360° por mouse/touch, muda a cor real do titânio/vidro ao vivo, compartilha link e gera mensagem WhatsApp exata para a variante selecionada.
- [x] Campos comerciais opcionais ausentes degradam com elegância (nenhum dado inventado ou link quebrado).
- [x] `prefers-reduced-motion: reduce` (SO) e `MotionToggle` (footer) desativam animações, Lenis, cursor e WebGL contínuo mantendo 100% do conteúdo visível e legível.
- [x] `axe-core` (WCAG 2.0/2.1 A + AA) = **0 violações críticas ou sérias** em Desktop (`1440`) e Mobile (`390`).

---

## 6. Critérios de Aprovação (Definition of Done)

O projeto será considerado pronto para publicação somente quando:
1. A identidade visual da LB CONNECT estiver 100% fiel ao `design.md` e à logo oficial (com estética de estúdio digital premiado, livre de AI slop).
2. O iPhone 15 Pro 3D funcionar com fluidez real em desktop e mobile, com fallback impecável em hardware modesto e `reduced-motion`.
3. Toda a jornada institucional + catálogo + conversão por WhatsApp estiver testada ponta a ponta, sem nenhum dado comercial inventado ou placeholder residual.
4. Todos os checklists técnicos, visuais, de acessibilidade e performance da Seção 5 estiverem validados e documentados.

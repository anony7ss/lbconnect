# LB CONNECT — Regras Permanentes de Desenvolvimento (`AGENTS.md`)

> **Escopo:** Este arquivo define as regras inegociáveis para qualquer agente de IA ou engenheiro que atuar neste repositório. Estas instruções permanecem válidas em todas as fases do projeto.

---

## 1. Autoridade da Documentação

1. **Ler antes de codar:** Antes de criar ou alterar qualquer arquivo, consulte `design.md`, `architecture.md`, `motion.md` e `PROJECT_PLAN.md`.
2. **Respeito integral ao `design.md`:** Paleta Preto & Branco ultra-clean (`#FFFFFF`, `#EAECEF`, `#0A0A0A`, azul oficial `#0A83CD` e derivados WCAG `#0870B2` / `#065C94` / `#38A8F5`), tipografia do projeto Brasa (`Chango` para display + `Bricolage Grotesque` para corpo/UI), linguagem de seções de Sushi Kaisō + Brasa e espaçamento generoso são contrato fechado. **Nunca improvise decisões visuais.**
3. **Respeito à identidade original:** A logo oficial da LB CONNECT jamais pode ser distorcida, esticada, redesenhada arbitrariamente ou aplicada sobre fundos incompatíveis (ex.: quadrado branco opaco colado em fundo `#090B0F`).
4. **Disciplina da cor azul (Regra 80 / 15 / 5):** Nunca preencha seções inteiras, cards inteiros ou gradientes neon com azul. O azul `#0A83CD` / `#0870B2` / `#38A8F5` atua estritamente como destaque cirúrgico de ação, precisão e autenticidade.

---

## 2. Integridade Comercial (Zero Invenção de Dados)

1. **Proibido inventar dados comerciais:** Jamais invente modelos em estoque, preços, descontos, parcelas, prazos de garantia, número de WhatsApp, `@instagram`, horários de funcionamento, e-mail, CNPJ, avaliações de clientes, números de vendas ou fotos falsas da loja.
2. **Dados confirmados únicos permitidos por padrão:**
   - Nome: **LB CONNECT**
   - Slogan: **Proporcionando conquistas desde 2019.**
   - Atividade: iPhones novos e seminovos, produtos Apple, assistência técnica e atendimento exclusivo/personalizado.
   - Endereço: **Avenida Assis Brasil, 3982 — Porto Alegre, RS.**
   - Início das atividades: **2019.**
3. **Tratamento de dados ausentes:** Toda informação comercial opcional vive em `src/config/brand.ts` (validada com Zod) ou em `src/data/*.ts`. Quando um campo não foi fornecido (`undefined`), a interface **omite o bloco elegantemente** ou exibe orientação clara (ex.: *"Consultar valor pelo WhatsApp"*), **nunca** exibindo números fictícios como `(51) 99999-9999` ou `Lorem ipsum` na versão final.
4. **Separação Dados × Interface:** Nunca espalhe arrays de produtos, preços ou strings comerciais dentro de componentes visuais. Toda leitura deve passar por `src/config/brand.ts`, `src/data/*` e `src/lib/catalog-utils.ts`.

---

## 3. Anti-AI-Slop e Qualidade de Estúdio

1. **Proibido:** Templates genéricos de e-commerce/Shopify, grids repetitivos de cards idênticos, excesso de `border-radius` arredondado em superfícies editoriais, glassmorphism em tudo, gradientes aleatórios, ícones genéricos decorativos sem função, copy publicitário exagerado, visual de dashboard ou cópia literal de `apple.com`.
2. **Não criar componentes genéricos sem necessidade:** Evite abstrações prematuras ou bibliotecas de UI inchadas. Crie componentes semânticos, enxutos, legíveis e com responsabilidade única.
3. **Sem placeholders genéricos na entrega final:** Nenhum arquivo de produção pode sair com textos de teste, imagens quebradas, rotas `TODO` ou implementações parciais.

---

## 4. Governança de Dependências e Stack

1. **Não instalar dependências sem justificativa técnica:** Toda dependência precisa estar prevista em `architecture.md` ou justificada explicitamente antes da instalação.
2. **Compatibilidade obrigatória React 19:** Ao instalar a camada 3D, utilizar **`@react-three/fiber` v9+** e **`@react-three/drei` v10+**. Nunca instalar R3F v8 com React 19.
3. **Sem motores concorrentes:**
   - **GSAP + ScrollTrigger + SplitText** é o único motor de animação UI/scroll. **Não** instalar `framer-motion` / `motion` ou `split-type`.
   - **Lenis** (desktop-only) é o único smooth scroll. **Não** usar `ScrollSmoother` simultaneamente.
4. **Next.js 16:** Antes de usar APIs de roteamento/caching/metadata no Next.js 16, respeitar as convenções oficiais da versão instalada (`node_modules/next/dist/docs/`).

---

## 5. Regras dos Modelos 3D (Catálogo Completo + Hero + Palcos)

1. **Nunca destruir ou sobrescrever os arquivos originais:** Os arquivos fonte na raiz (`iphone_11.glb`, `iphone_12_pro.glb`, `apple_iphone_13_pro_max.glb`, `iphone_14_pro.glb`, `iphone_15_pro.glb`, `iphone_16_pro_max.glb`, `iphone_17_pro.glb`, `iphone_duo_3d_model_-_by_pikkme_studio.glb`, `apple-iphone-18-pro-max-silver-2026/`) são as fontes mestres. Toda otimização (WebP/quantize/join) gera cópias derivadas em `public/models/*.opt.glb`.
2. **Code-splitting obrigatório:** Os canvases Three.js/R3F só podem ser carregados via `next/dynamic(..., { ssr: false })` nas rotas autorizadas (`/`, `/catalogo/[slug]`, `/assistencia`, `/sobre` e `/bio`). Rotas estáticas (`/catalogo`, `/privacidade`, `/termos`, `/cookies`) não podem importar `three`, `@react-three/fiber` ou `@react-three/drei`.
3. **Zero re-render no scroll:** O progresso do `ScrollTrigger` e o rastreamento do ponteiro devem atualizar refs mutáveis consumidas no `useFrame` — nunca chamar `setState` por frame.
4. **Higiene de GPU e Fallback:** Pausar renderização (`frameloop="never"`) quando cada palco 3D sair do viewport, limitar DPR (`<= 2` desktop, `<= 1.5` mobile), garantir disposal limpo e manter recortes WebP transparentes estáticos como LCP imediato e fallback para `reduced-motion`, `isLowPower()` e ausência de WebGL2.
5. **Licenças dos modelos:** Manter atribuição discreta CC-BY-4.0 (`atomle`, `DatSketch`, `mister dude`, `Sketcher`, `MajdyModels`, `Ranguel`, `PikkmeStudios` / Sketchfab) na página `/termos`.

---

## 6. Motion, Responsividade, Acessibilidade e Performance

1. **Não remover efeitos existentes sem autorização:** Após implementar as animações planejadas em `motion.md`, não simplifique nem remova coreografias silenciosamente durante refatorações.
2. **Acessibilidade obrigatória (WCAG 2.1 AA):**
   - Todo conteúdo visível no SSR sem depender de JS para ficar `opacity: 1`.
   - `prefers-reduced-motion: reduce` respeitado no primeiro paint (script anti-FOUC) + `MotionToggle` acessível no footer.
   - Navegação completa por teclado (`skip-link`, `:focus-visible` nítido, foco restaurado em `<main>` nas transições de rota, `inert` em menus/modais fechados, fechamento por `Escape`).
   - Contraste mínimo `4.5:1` em texto normal e `3:1` em títulos grandes/componentes gráficos.
3. **Responsividade real:** Validar obrigatoriamente sem overflow horizontal nos viewports `360px`, `390px`, `412px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px` e `2560px`.
4. **Performance:**
   - Fontes 100% locais em `.woff2` (`next/font/local`).
   - Imagens otimizadas (`sharp` -> WebP/AVIF, `sizes` corretos, `priority` apenas no LCP).
   - Google Maps carregado **exclusivamente sob clique** do usuário.
   - Listeners `scroll`, `resize`, `pointermove` sempre `{ passive: true }` e sem `getBoundingClientRect()` dentro de handlers de scroll.

---

## 7. Portão de Qualidade Antes de Concluir Qualquer Entrega

Nenhuma tarefa de implementação é considerada concluída até passar em todos os itens:
1. `npm run typecheck` (`tsc --noEmit`) com **0 erros**.
2. `npm run lint` com **0 erros**.
3. `npm run build` concluído com sucesso e verificação de que Three.js não vazou para rotas secundárias.
4. Verificação visual e funcional em navegador real (desktop + mobile + reduced-motion), com **0 erros de console / pageerror**, **0 overflow horizontal** e **0 violações críticas/sérias no `axe-core`**.
5. Sem regressões visuais em seções já aprovadas.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

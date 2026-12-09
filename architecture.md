# LB CONNECT — Arquitetura Técnica, 3D e Catálogo (`architecture.md`)

> **Status do documento:** Especificação arquitetural oficial (pré-implementação).  
> **Stack alvo:** Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 + CSS Tokens · GSAP 3.15 + Lenis · Three.js + React Three Fiber v9 + Drei v10.

---

## 1. Princípios Arquiteturais

1. **Server Components por padrão, Client Islands por necessidade:** Páginas, metadados, SEO, leitura de catálogo e estrutura semântica rodam em React Server Components (RSC). Apenas módulos com interatividade real, GSAP/ScrollTrigger, filtros de cliente e canvas WebGL levam `"use client"`.
2. **Separação estrita entre Dados Comerciais e Interface:** Nenhuma informação comercial (modelos, armazenamento, cores, preços, WhatsApp, horários, endereço) fica espalhada em JSX. Tudo nasce em `src/config/brand.ts` e `src/data/*`, validado por schemas **Zod**.
3. **Zero bibliotecas concorrentes ou redundantes:** Um único motor de animação UI/scroll (**GSAP 3.15**), um único smooth scroll desktop (**Lenis**, nunca junto com ScrollSmoother), **sem** `framer-motion`/`motion` duplicado, e **sem** bibliotecas genéricas de UI pesadas.
4. **3D de verdade com disciplina de Core Web Vitals:** O bundle WebGL (`three`, `@react-three/fiber`, `@react-three/drei`) é carregado exclusivamente na Home via `next/dynamic(..., { ssr: false })`, com poster WebP de LCP instantâneo e modelo GLB otimizado de forma não-destrutiva.
5. **Degradação graciosa total:** Falha de WebGL, dispositivos modestos (`isLowPower`), `prefers-reduced-motion` ou campos comerciais ainda não informados nunca quebram a página nem exibem dados inventados.

---

## 2. Estrutura de Diretórios

```text
LB Connect/
├── iphone_15_pro.glb                 # Asset original bruto (INTOCADO — fonte mestre)
├── design.md                         # Contrato visual e direção criativa
├── architecture.md                   # Este documento
├── motion.md                         # Coreografia completa de motion e 3D
├── AGENTS.md                         # Regras permanentes para agentes
├── PROJECT_PLAN.md                   # Escopo, fases, testes e critérios de aprovação
├── next.config.ts                    # Headers de segurança, AVIF/WebP, poweredByHeader: false
├── tsconfig.json                     # strict: true, paths "@/*"
├── eslint.config.mjs                 # ESLint 9 + eslint-config-next
├── postcss.config.mjs                # @tailwindcss/postcss (Tailwind v4)
├── package.json
├── .env.example                      # Variáveis comerciais opcionais (WhatsApp, Instagram, Maps...)
├── public/
│   ├── brand/
│   │   ├── lb-connect-logo-light.svg # Logo oficial positiva (preta + selo #0A83CD, fundo transparente)
│   │   └── lb-connect-logo-dark.svg  # Logo oficial negativa (branca + selo #0A83CD, p/ fundos escuros)
│   ├── models/
│   │   └── iphone-15-pro.opt.glb     # Cópia otimizada para web (~1.5–2.0 MB, gerada via script)
│   └── images/
│       ├── hero/
│       │   └── iphone-15-pro-poster.webp   # Render estático do ângulo 0 (LCP + fallback)
│       ├── catalog/                  # Fotos reais dos produtos cadastrados (WebP otimizado)
│       ├── store/                    # Fotos reais da loja física / assistência (quando entregues)
│       └── raw/                      # Originais não versionados / fonte do script sharp
├── scripts/
│   ├── optimize-assets.mjs           # Copia fontes WOFF2 (@fontsource) + otimiza fotos (sharp)
│   ├── optimize-model.mjs            # Otimiza iphone_15_pro.glb -> public/models/iphone-15-pro.opt.glb
│   └── verify-viewports.mjs          # Playwright + axe-core nos viewports 360..2560px
├── tests/
│   └── smoke.spec.ts                 # E2E: rotas, filtros de catálogo, WhatsApp, teclado, reduced-motion
└── src/
    ├── app/
    │   ├── layout.tsx                # Fontes locais, script anti-FOUC motion, providers, JSON-LD
    │   ├── page.tsx                  # Home (/) — 8 seções editoriais
    │   ├── not-found.tsx             # 404 editorial
    │   ├── error.tsx                 # Error boundary amigável
    │   ├── opengraph-image.tsx       # OG dinâmico da marca
    │   ├── robots.ts                 # Regras de indexação
    │   ├── sitemap.ts                # Sitemap dinâmico incluindo /catalogo/[slug]
    │   ├── catalogo/
    │   │   ├── page.tsx              # Catálogo completo (/catalogo)
    │   │   └── [slug]/
    │   │       └── page.tsx          # Detalhe individual (/catalogo/[slug])
    │   ├── assistencia/
    │   │   └── page.tsx              # Assistência técnica dedicada (/assistencia)
    │   ├── sobre/
    │   │   └── page.tsx              # História desde 2019 e localização (/sobre)
    │   ├── privacidade/
    │   │   └── page.tsx              # Política de privacidade
    │   ├── termos/
    │   │   └── page.tsx              # Termos de uso + créditos/licenças (incl. CC-BY-4.0 se aplicável)
    │   └── styles/
    │       ├── globals.css           # Orquestrador de imports (@import "tailwindcss" + camadas)
    │       ├── tokens.css            # Variáveis CSS: cores, tipografia, raios, curvas, espaçamento
    │       ├── base.css              # Reset, tipografia fluida, focus-visible, scrollbar, safe-area
    │       ├── components.css        # Navbar, Hero, Seções, Catálogo, Footer, responsividade
    │       └── motion.css            # SplitText masks, cortina de rota, cursor Top Layer, reduced-motion
    ├── config/
    │   └── brand.ts                  # Fonte única de dados comerciais (validados com Zod)
    ├── types/
    │   └── catalog.ts                # Interfaces TypeScript do catálogo e ecossistema
    ├── data/
    │   ├── catalog.ts                # Inventário estruturado de iPhones (separado da UI)
    │   ├── ecosystem.ts              # Categorias do Universo Apple confirmadas pela marca
    │   ├── experience.ts             # Os 5 pilares da Experiência LB CONNECT
    │   └── assistance.ts             # Informações e frentes da Assistência Técnica
    ├── fonts/                        # WOFF2 locais do projeto Brasa (Chango + Bricolage Grotesque)
    ├── lib/
    │   ├── gsap.ts                   # Registro único GSAP + CustomEase + helpers isTouch/isLowPower/Lenis
    │   ├── metadata.ts               # Helper pageMetadata() com Open Graph e canonical
    │   ├── catalog-utils.ts          # Normalização de busca, filtros, formatação de preço, link WhatsApp
    │   └── webgl.ts                  # Detecção segura de suporte WebGL2 e tier de GPU
    ├── providers/
    │   └── transition-provider.tsx   # Cortina de rota, prefetch no hover, foco em <main>, safety timer
    └── components/
        ├── chrome/
        │   ├── navbar.tsx            # Navbar adaptativa ([data-nav], compact, hide/reveal, menu fullscreen)
        │   ├── footer.tsx            # Footer monumental com wordmark animado e MotionToggle
        │   ├── brand-logo.tsx        # Wrapper da logo oficial (preserva proporção e clear space)
        │   └── theme-color.tsx       # Sincronização dinâmica de theme-color / safe-area iOS / scrollbar
        ├── motion/
        │   ├── smooth-scroll.tsx     # Lenis desktop + ref-counted scroll-lock + motor declarativo GSAP
        │   ├── motion-preference.tsx # motionBootScript anti-FOUC + useMotionEnabled + MotionToggle
        │   ├── preloader.tsx         # Abertura rápida coreografada (opcional, desativada em reduced-motion)
        │   └── editorial-cursor.tsx  # Cursor Top Layer (popover="manual") desktop-only
        ├── three/
        │   ├── hero-stage-state.ts      # Refs mutáveis (scroll/drag) zero re-render por frame
        │   ├── home-3d-context.tsx      # Contexto do 3D viajante na Home
        │   ├── home-3d-traveler.tsx     # Wrapper dynamic(ssr:false) do 3D que desce entre seções no desktop
        │   ├── traveler-canvas.tsx      # <Canvas> R3F v9 único da Home com frameloop pausado no Footer
        │   ├── iphone-stage-loader.tsx  # Palco 3D local mobile/tablet + poster LCP transparente
        │   ├── iphone-canvas.tsx        # <Canvas> R3F v9 local interativo 360° por toque/mouse
        │   ├── iphone-model.tsx         # Carregamento useGLTF, centralização, rotação e morfagem PBR de cores
        │   └── studio-lights.tsx        # <Environment> procedural com <Lightformer> de estúdio
        ├── home/
        │   ├── hero.tsx              # Ato 01 — Palco 3D branco (#FFFFFF) + disco suave + Chango monumental
        │   ├── marquee-strip.tsx     # Faixa contínua preta (#0A0A0A) estilo Sushi/Brasa
        │   ├── manifesto.tsx         # Ato 02 — Manifesto [data-words] + recortes transparentes / 3D viajante
        │   ├── featured-devices.tsx  # Ato 03 — Cards limpos estilo Brasa/Sushi Deck (#EAECEF)
        │   ├── experience-pillars.tsx# Ato 04 — Experiência preta (#0A0A0A) com fios e setas SVG no scroll
        │   ├── apple-universe.tsx    # Ato 05 — Kaiten branco com 4 discos + onda SVG desenhada no scroll
        │   ├── technical-care.tsx    # Ato 06 — Split assimétrico em preto puro (#0A0A0A)
        │   ├── store-location.tsx    # Ato 07 — Sede Av. Assis Brasil, 3982 + Google Maps sob demanda
        │   └── final-cta.tsx         # Ato 08 — Bloco final em platina (#EAECEF) antes do Footer preto
        ├── catalog/
        │   ├── catalog-explorer.tsx  # Filtros sincronizados à URL, busca normalizada, recortes transparentes
        │   ├── device-detail.tsx     # Visualizador 3D 360° + troca de cor em tempo real + galeria + WhatsApp
        │   ├── device-3d-viewer.tsx  # Wrapper dynamic(ssr:false) do visualizador 3D de detalhes
        │   ├── device-3d-canvas.tsx  # <Canvas> R3F v9 de detalhes com rotação 360°, presets e PBR por cor
        │   └── share-button.tsx      # Web Share API + fallback clipboard com feedback
        └── ui/
            ├── wave-divider.tsx      # Ondas senoidais sem emenda animadas no scroll entre seções
            ├── inquiry-button.tsx    # CTA contextual (WhatsApp quando configurado ou modal de contato)
            ├── icons.tsx             # Ícones SVG autorais finos (stroke 1.5px, zero dependência externa)
            └── dialog.tsx            # Wrapper acessível para <dialog> nativo
```

---

## 3. Dependências e Matriz de Compatibilidade

Baseado diretamente nas versões comprovadas em **Sushi Kaisō**, **Brasa** e **Varisa**, acrescido da camada 3D compatível com **React 19**:

### 3.1 Produção (`dependencies`)
| Pacote | Versão Alvo | Finalidade | Justificativa |
|---|---|---|---|
| `next` | `^16.5.1` | Framework App Router + SSG/ISR + Image Optimization | Mesmo patamar de produção da Varisa/Sushi/Brasa. |
| `react` / `react-dom` | `^19.3.1` | Runtime UI | Compatível com Next 16.5 e R3F v9. |
| `gsap` | `^3.15.1` | `ScrollTrigger`, `SplitText`, `CustomEase`, timelines | Motor único de animação (SplitText oficial incluso). |
| `@gsap/react` | `^2.1.2` | Hook `useGSAP` com cleanup seguro em React 19 | Evita leaks de ScrollTrigger em strict mode/navegação. |
| `lenis` | `^1.3.30` | Smooth scroll exclusivamente no desktop (`pointer: fine`) | Importado dinamicamente (`import("lenis")`) apenas em desktop; zero custo em mobile. |
| `three` | `^0.172.0` | Engine WebGL PBR para o iPhone 15 Pro 3D | Necessário para renderização realista do modelo GLB. |
| `@react-three/fiber` | `^9.1.0` *(obrigatório v9+)* | Renderer declarativo React para Three.js | **Crítico:** R3F v8 NÃO suporta React 19; v9 é obrigatório. |
| `@react-three/drei` | `^10.0.0` *(obrigatório v10+)* | `useGLTF`, `Environment`, `Lightformer` | Versão compatível com R3F v9 e React 19. |
| `zod` | `^4.6.7` | Validação de variáveis comerciais e catálogo | Garante que dados inválidos ou ausentes nunca quebrem a UI. |

### 3.2 Desenvolvimento (`devDependencies`)
- `typescript` (`^5.9` / `^6.0`), `@types/node`, `@types/react`, `@types/react-dom`, `@types/three`
- `tailwindcss` (`^4.3.5`), `@tailwindcss/postcss` (`^4.3.5`)
- `eslint` (`^9.x`), `eslint-config-next` (`^16.5.1`)
- `sharp` (`^0.35.6`) — pipeline local de otimização de imagens para WebP/AVIF
- `@fontsource/chango`, `@fontsource/bricolage-grotesque` — fonte OFL dos arquivos `.woff2` copiados para `src/fonts/` (mesma dupla tipográfica do projeto Brasa)
- `@gltf-transform/core`, `@gltf-transform/extensions`, `@gltf-transform/functions` *(ou CLI)* — otimização offline do GLB
- `@playwright/test`, `@axe-core/playwright` — QA automatizado cross-viewport e WCAG AA

### 3.3 Exclusões Deliberadas
- **Sem `framer-motion` / `motion`:** Redundante com GSAP + CSS transitions (como provado na auditoria do Brasa vs Varisa).
- **Sem `ScrollSmoother`:** Concorrente direto do Lenis; usar apenas Lenis + ScrollTrigger evita conflitos de cálculo de scroll e reduz peso.
- **Sem `split-type`:** GSAP 3.15 já inclui `gsap/SplitText` nativo com `mask: "lines"` e `autoSplit: true`.
- **Sem bibliotecas de componentes genéricos (MUI, Ant, Chakra, Shadcn full):** Mantém estética 100% autoral sem CSS supérfluo.

---

## 4. Integração Técnica do Modelo 3D (`iphone_15_pro.glb`)

### 4.1 Diagnóstico Forense do Arquivo Real
Dados extraídos diretamente da leitura binária de `c:\Users\Anonymous\Desktop\LB Connect\iphone_15_pro.glb`:
- **Formato:** glTF 2.0 binary (`.glb`) — **10.356.288 bytes (9,88 MB)**.
- **Origem / Licença:** `Sketcher (https://sketchfab.com/jnanbr07)` · **`CC-BY-4.0`** · exportado de pipeline USDZ (`Sketchfab-16.17.0`).
  - *Ação obrigatória:* Incluir atribuição discreta na página `/termos` (seção de créditos/licenças) enquanto este modelo CC-BY-4.0 estiver em uso, ou substituí-lo caso o cliente forneça modelo próprio licenciado.
- **Extensões:** `extensionsUsed: ["KHR_materials_emissive_strength"]`, `extensionsRequired: []` → **100% compatível** com Three.js + R3F + Drei.
- **Geometria:** `64.229` triângulos, `47.571` vértices, `89` meshes/primitives, `37` materiais, `0` animações, `0` câmeras.
- **Dimensões e Orientação Reais:**
  - `USDRoot_1` aplica escala `0.01`, resultando em dimensões reais em metros: **`0.0777 m` (L) × `0.1595 m` (A) × `0.0123 m` (P)**, centrado em `(0, 0, 0)`.
  - **Tela OLED (`Object_31`, material `pIJKfZsazmcpEiU`):** voltada para **`-Z`** (`z = -0.62` local).
  - **Vidro traseiro + Módulo de câmera tripla (`Object_43/44/51/61/74`):** voltados para **`+Z`** (`z = +0.16..+0.60` local).
  - **Acabamento:** **Titânio Preto (Black Titanium)** com textura de metal escovado (`tex_6.jpg`) e wallpaper emissivo original escuro/prata (`tex_18.png`, `1024×2048`, `1,60 MB` sozinho!).
- **Distribuição do Peso (9,88 MB):**
  - **6,30 MB (64%)** são 31 texturas PNG/JPEG sem compressão moderna (destaque para `tex_18.png` 1,60 MB, `tex_14.png` 913 KB, `tex_13.png` 837 KB, `tex_15.png` 786 KB).
  - **3,43 MB (35%)** são buffers de geometria sem compressão Draco/Meshopt.

### 4.2 Pipeline de Otimização (Não-Destrutivo)
Durante a Fase 1 de implementação, o script `scripts/optimize-model.mjs` lerá `iphone_15_pro.glb` (sem nunca alterá-lo) e gerará `public/models/iphone-15-pro.opt.glb` aplicando:
1. **`dedup()` e `prune()`:** Remove materiais/acessores/texturas duplicadas (ex.: `tex_0` e `tex_17` de 0.1 KB).
2. **`join()` por material (quando seguro):** Reduz de `89` draw calls para ~`25–35` draw calls, melhorando drasticamente o FPS em celulares.
3. **Compressão de texturas para WebP (`textureCompress`):** Converte PNGs de 1024–2048px em WebP (max `1024px` para tela/normal maps e `512px` para mapas auxiliares de roughness), cortando os `6,30 MB` de texturas para **`~0,6–0,9 MB`**.
4. **Compressão de geometria (`meshopt` ou `quantize` + `draco`):** Corta os `3,43 MB` de geometria para **`~0,6–0,9 MB`**.
5. **Meta final do GLB em runtime:** **`<= 2,0 MB`** (redução de ~80%), mantendo fidelidade visual fotográfica do titânio escovado, tela emissiva e lentes.

### 4.3 Arquitetura de Renderização 3D Zero-Re-Render
Inspirada no desacoplamento de `PlanetonoWorld.ts`, mas com ergonomia de R3F v9:
- **Estado mutável fora do React:** Um objeto `scrollState = { progress: 0, pointerX: 0, pointerY: 0, visible: true }` é atualizado por `ScrollTrigger.create({ onUpdate })` e por um listener `pointermove` passivo — **zero `setState` durante o scroll ou movimento do mouse**.
- **Loop `useFrame` condicional:** Dentro de `iphone-model.tsx`, `useFrame((_, delta) => ...)` interpola suavemente (`THREE.MathUtils.damp`) a rotação Y/X, posição e câmera com base em `scrollState`.
- **Pausa real fora da tela (GPU Hygiene):** Um `IntersectionObserver` / `ScrollTrigger` no container do Hero alterna `frameloop` entre `"always"` (quando o Hero está visível) e `"never"` (quando o usuário já rolou para as seções abaixo), liberando **100% da GPU** no restante da página!
- **Calibração de Renderer:**
  - `antialias: true`, `powerPreference: "high-performance"`, `alpha: true` (integra perfeitamente ao fundo `#090B0F` sem corte de borda).
  - `gl.toneMapping = THREE.ACESFilmicToneMapping`, `gl.toneMappingExposure = 1.15`.
  - `dpr`: `[1, 2]` no desktop, `[1, 1.5]` no mobile.
- **Estratégia de Carregamento Progressivo & Fallbacks:**
  1. **Frame 0 (SSR / LCP):** Renderiza imediatamente `<Image src="/images/hero/iphone-15-pro-poster.webp" priority fetchPriority="high" />` capturado do próprio modelo no ângulo inicial.
  2. **Hidratação:** `iphone-stage-loader.tsx` carrega o chunk R3F + `iphone-15-pro.opt.glb` de forma assíncrona (`dynamic(..., { ssr: false })`). Quando `onReady` dispara após o primeiro frame renderizado, o canvas faz fade-in suave (`0.45s`) sobre o poster.
  3. **Fallback automático:** Se `prefers-reduced-motion: reduce`, `isLowPower()` (`saveData` ou `<= 4` cores em mobile), ou WebGL2 indisponível, o poster estático permanece em tela sem baixar o bundle 3D — zero desperdício de bateria e dados.
  4. **Cleanup:** Ao desmontar (ex.: navegação para `/catalogo`), `useGLTF.clear` / disposal adequado evita retenção desnecessária de contexto WebGL.

---

## 5. Arquitetura do Catálogo e Estrutura de Dados

### 5.1 Separação de Camadas
- **Configuração da Marca (`src/config/brand.ts`):** Centraliza dados fixos confirmados + campos opcionais validados por Zod via `.env`:
  ```ts
  // Campos confirmados pela marca:
  // name: "LB CONNECT"
  // slogan: "Proporcionando conquistas desde 2019."
  // foundedYear: 2019
  // address: "Avenida Assis Brasil, 3982"
  // city: "Porto Alegre, RS"
  //
  // Campos opcionais via env (omitidos da UI quando ausentes — nunca inventados):
  // whatsapp (NEXT_PUBLIC_WHATSAPP_NUMBER)
  // instagram (NEXT_PUBLIC_INSTAGRAM_URL)
  // hours (NEXT_PUBLIC_OPENING_HOURS)
  // email (NEXT_PUBLIC_CONTACT_EMAIL)
  // mapsUrl / mapsEmbed (NEXT_PUBLIC_GOOGLE_MAPS_URL / EMBED)
  // siteUrl (NEXT_PUBLIC_SITE_URL)
  ```
- **Esquema do Catálogo (`src/types/catalog.ts`):**
  ```ts
  export type DeviceCondition = "novo" | "seminovo";
  export type AvailabilityStatus = "disponivel" | "sob-consulta" | "esgotado";
  export type ProductCategory = "iphone" | "acessorio" | "apple";

  export interface ColorVariant {
    id: string;
    name: string;        // Ex.: "Titânio Preto"
    hex: string;         // Swatch visual real
    images: string[];    // Caminhos em /images/catalog/...
  }

  export interface CatalogItem {
    slug: string;
    name: string;
    family: string;                  // Ex.: "Linha 15 Pro", "Linha 15", etc.
    category: ProductCategory;
    condition: DeviceCondition;
    featured?: boolean;
    storageOptions: string[];        // Ex.: ["128 GB", "256 GB"]
    colors: ColorVariant[];
    priceCents?: number;             // Opcional — nunca inventado
    availability?: AvailabilityStatus; // Opcional — nunca inventado
    conditionSummary?: string;       // Opcional (ex.: nota real sobre estado/garantia)
    highlights: string[];            // Atributos factuais curtos
    description: string;
  }
  ```
- **Facilidade de Manutenção Futura:** Como toda leitura do catálogo passa por um módulo de repositório (`src/lib/catalog-utils.ts` com funções `getAllDevices()`, `getFeaturedDevices()`, `getDeviceBySlug(slug)`), migrar no futuro de `src/data/catalog.ts` para um CMS (Sanity, Strapi, Notion ou Supabase) exigirá alterar **apenas 1 arquivo**, sem tocar em nenhum componente visual.

### 5.2 Fluxo de Conversão pelo WhatsApp (Sem Checkout Complexo)
- Função pura `buildWhatsAppProductUrl(item, selectedStorage, selectedColor, pageUrl)`:
  - Gera mensagem limpa, humana e estruturada:
    > *"Olá, LB CONNECT! Vi o {item.name} ({conditionLabel}, {storage}, {color}) no site e gostaria de consultar disponibilidade e condições. {pageUrl}"*
- Se `NEXT_PUBLIC_WHATSAPP_NUMBER` ainda não estiver configurado em ambiente de preview/staging, os botões de consulta direcionam para a seção de contato/endereço ou exibem estado claro sem gerar links quebrados para números fictícios (`5511900000000` é proibido em produção!).

---

## 6. Estratégia de Renderização, Performance e Core Web Vitals

### 6.1 Estratégia por Rota
| Rota | Modo Next.js | Observações |
|---|---|---|
| `/` | Static / SSG | HTML completo no SSR + Poster Hero LCP; chunk 3D carregado sob demanda no cliente. |
| `/catalogo` | Static / SSG + Client Filter Island | Filtros instantâneos em memória + sincronização via `URLSearchParams` (sem round-trip de rede). |
| `/catalogo/[slug]` | SSG (`generateStaticParams`) | Metadados, título e Open Graph gerados individualmente por aparelho. |
| `/assistencia`, `/sobre`, `/privacidade`, `/termos` | Static / SSG | Zero Three.js no bundle; carregamento instantâneo. |

### 6.2 Orçamentos de Performance (Budgets)
- **LCP (Mobile 4G simulado / Desktop):** `<= 2.5s` mobile · `<= 1.6s` desktop (garantido pelo poster WebP `priority` no Hero antes do GLB).
- **CLS:** `<= 0.02` (dimensões explícitas em toda `<Image>`, fontes locais com `display: swap`, palco Hero com altura reservada em CSS).
- **INP:** `<= 100ms` (zero `setState` no scroll, regiões `[data-nav]` cacheadas, `passive: true` em todos os listeners).
- **Bundle 3D:** Isolado exclusivamente na Home; GLB otimizado `<= 2.0 MB`.
- **Google Maps:** Iframe carregado estritamente sob clique do usuário (`LocationCta`), evitando ~400 KB de JS de terceiros no carregamento inicial.

---

## 7. SEO, Metadados, Dados Estruturados e Segurança

- **SEO Local Porto Alegre:** Títulos, descrições e textos otimizados naturalmente para *"LB CONNECT"*, *"iPhones novos e seminovos em Porto Alegre"*, *"Assistência técnica Apple Av. Assis Brasil, 3982"*.
- **Metadados (`src/lib/metadata.ts`):** `metadataBase`, `title.template: "%s | LB CONNECT"`, `canonical`, `openGraph` (`locale: "pt_BR"`, `type: "website"`), `twitter: { card: "summary_large_image" }`.
- **JSON-LD (`src/app/layout.tsx`):** Schema `MobilePhoneStore` / `LocalBusiness` contendo apenas dados verificados (`name`, `description`, `foundingDate: "2019"`, `PostalAddress`: `Avenida Assis Brasil, 3982`, `Porto Alegre`, `RS`, `BR`, e opcionalmente `telephone`/`sameAs` quando configurados).
- **JSON-LD de Produto (`/catalogo/[slug]`):** Schema `Product` sem inventar `price` ou `availability` quando não fornecidos (somente emite `offers` quando `priceCents` estiver presente!).
- **Segurança (`next.config.ts`):** `poweredByHeader: false` + headers `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Indexação segura:** `robots` habilita `index: true` somente quando `NEXT_PUBLIC_SITE_URL` de produção estiver configurado (padrão seguro herdado de Varisa/Brasa, evitando indexação acidental de previews).

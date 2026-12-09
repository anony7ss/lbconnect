"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { brand } from "@/config/brand";
import type { CatalogItem, Device3DModel, DeviceCondition } from "@/types/catalog";

const MODEL_PREFETCH_PATHS: Record<Device3DModel, string> = {
  "iphone-11": "/models/iphone-11.opt.glb",
  "iphone-12-pro": "/models/iphone-12-pro.opt.glb",
  "iphone-13-pro-max": "/models/iphone-13-pro-max.opt.glb",
  "iphone-14-pro": "/models/iphone-14-pro.opt.glb",
  "iphone-15-pro": "/models/iphone-15-pro.opt.glb",
  "iphone-16-pro-max": "/models/iphone-16-pro-max.opt.glb",
  "iphone-17-pro": "/models/iphone-17-pro.opt.glb",
  "iphone-18-pro-max": "/models/iphone-pro-silver.opt.glb",
  "iphone-duo": "/models/iphone-duo.opt.glb",
};

const prefetchedModels = new Set<string>();
function warmModelCache(model?: Device3DModel) {
  if (!model || typeof window === "undefined") return;
  const url = MODEL_PREFETCH_PATHS[model];
  if (!url || prefetchedModels.has(url)) return;
  prefetchedModels.add(url);
  // Aquecimento HTTP leve em segundo plano (zero Three.js na rota /catalogo)
  fetch(url, { priority: "low" } as RequestInit).catch(() => {
    prefetchedModels.delete(url);
  });
}
import {
  buildDeviceInquiryMessage,
  formatAvailability,
  formatCondition,
  formatPrice,
  normalizeQuery,
} from "@/lib/catalog-utils";
import { TransitionLink } from "@/providers/transition-provider";
import { useInquiry } from "@/providers/inquiry-provider";
import { ArrowRight, SearchIcon, WhatsAppIcon } from "@/components/ui/icons";

interface CatalogExplorerProps {
  items: CatalogItem[];
  families: string[];
  storages: string[];
}

type ConditionFilter = "todos" | DeviceCondition;

export function CatalogExplorer({ items, families, storages }: CatalogExplorerProps) {
  const searchParams = useSearchParams();
  const { openInquiry } = useInquiry();

  const initialCondition = searchParams.get("condicao");
  const [condition, setCondition] = useState<ConditionFilter>(
    initialCondition === "novo" || initialCondition === "seminovo" ? initialCondition : "todos",
  );
  const [family, setFamily] = useState<string>(searchParams.get("linha") ?? "todas");
  const [storage, setStorage] = useState<string>(searchParams.get("armazenamento") ?? "todos");
  const [query, setQuery] = useState<string>(searchParams.get("q") ?? "");

  // Sincroniza filtros na URL sem disparar re-navegação RSC (zero travamento ao abrir /catalogo ou filtrar)
  useEffect(() => {
    const params = new URLSearchParams();
    if (condition !== "todos") params.set("condicao", condition);
    if (family !== "todas") params.set("linha", family);
    if (storage !== "todos") params.set("armazenamento", storage);
    if (query.trim()) params.set("q", query.trim());
    const qs = params.toString();
    const target = qs ? `/catalogo?${qs}` : "/catalogo";
    const current = `${window.location.pathname}${window.location.search}`;
    if (current !== target) {
      window.history.replaceState(null, "", target);
    }
  }, [condition, family, storage, query]);

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    return items.filter((item) => {
      if (condition !== "todos" && item.condition !== condition) return false;
      if (family !== "todas" && item.family !== family) return false;
      if (storage !== "todos" && !item.storageOptions.includes(storage)) return false;
      if (q) {
        const haystack = normalizeQuery(
          `${item.name} ${item.family} ${formatCondition(item.condition)} ${item.storageOptions.join(" ")} ${item.colors
            .map((c) => c.name)
            .join(" ")} ${item.description}`,
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, condition, family, storage, query]);

  const resetFilters = () => {
    setCondition("todos");
    setFamily("todas");
    setStorage("todos");
    setQuery("");
  };

  return (
    <section className="sec sec-soft catalog-sec" data-nav="dark" data-theme-color="#EAECEF">
      <div className="container">
        <div className="catalog-toolbar">
          <div className="catalog-toolbar-top">
            <div className="catalog-segment" role="group" aria-label="Filtrar por condição">
              {(["todos", "novo", "seminovo"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={condition === c}
                  className={`catalog-seg-btn${condition === c ? " is-on" : ""}`}
                  onClick={() => setCondition(c)}
                >
                  {c === "todos" ? "Todos" : c === "novo" ? "Novos" : "Seminovos"}
                </button>
              ))}
            </div>

            <label className="catalog-search">
              <span className="sr-only">Buscar modelo, cor ou capacidade</span>
              <SearchIcon className="icon icon-sm" />
              <input
                id="catalog-search"
                name="q"
                type="search"
                placeholder="Buscar modelo, cor ou GB..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </div>

          <div className="catalog-toolbar-facets">
            {families.length > 1 && (
              <div className="catalog-facet">
                <span className="catalog-facet-label">Linha</span>
                <div className="filter-group" role="group" aria-label="Filtrar por linha">
                  <button
                    type="button"
                    aria-pressed={family === "todas"}
                    className={`filter-pill${family === "todas" ? " is-on" : ""}`}
                    onClick={() => setFamily("todas")}
                  >
                    Todas
                  </button>
                  {families.map((fam) => (
                    <button
                      key={fam}
                      type="button"
                      aria-pressed={family === fam}
                      className={`filter-pill${family === fam ? " is-on" : ""}`}
                      onClick={() => setFamily(fam)}
                    >
                      {fam}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="catalog-facet">
              <span className="catalog-facet-label">Capacidade</span>
              <div className="filter-group" role="group" aria-label="Filtrar por armazenamento">
                <button
                  type="button"
                  aria-pressed={storage === "todos"}
                  className={`filter-pill${storage === "todos" ? " is-on" : ""}`}
                  onClick={() => setStorage("todos")}
                >
                  Todas
                </button>
                {storages.map((st) => (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={storage === st}
                    className={`filter-pill${storage === st ? " is-on" : ""}`}
                    onClick={() => setStorage(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="catalog-status-row">
          <span role="status" className="catalog-count">
            {filtered.length} {filtered.length === 1 ? "aparelho listado" : "aparelhos listados"}
          </span>
          {(condition !== "todos" || family !== "todas" || storage !== "todos" || query.trim()) && (
            <button type="button" className="catalog-clear" onClick={resetFilters}>
              Limpar filtros
            </button>
          )}
        </div>

        <p className="catalog-demo-note" role="note">
          <span className="catalog-demo-dot" aria-hidden="true" />
          <span>
            <strong>Modelos demonstrativos:</strong> os aparelhos, cores e representações em 3D são ilustrativos para
            referência visual. Consulte nossa equipe pelo WhatsApp para confirmar estoque real, condições e valores
            atualizados.
          </span>
        </p>

        {filtered.length > 0 ? (
          <div className="catalog-grid">
            {filtered.map((item, idx) => {
              const primaryImage = item.colors[0]?.images[0];
              const isAboveFold = idx < 3;
              return (
                <article
                  key={item.slug}
                  className="catalog-card"
                  onPointerEnter={() => warmModelCache(item.model3d)}
                  onTouchStart={() => warmModelCache(item.model3d)}
                >
                  <div className="catalog-card-top">
                    <span className={`cond-pill cond-${item.condition}`}>{formatCondition(item.condition)}</span>
                    <span className="catalog-card-family">{item.family}</span>
                  </div>

                  <TransitionLink
                    href={`/catalogo/${item.slug}`}
                    className="catalog-card-media"
                    aria-label={`Ver detalhes de ${item.name} (${formatCondition(item.condition)})`}
                  >
                    {primaryImage && (
                      <Image
                        src={primaryImage}
                        alt={`${item.name} — ${formatCondition(item.condition)}`}
                        width={760}
                        height={950}
                        loading={isAboveFold ? "eager" : "lazy"}
                        decoding={isAboveFold ? "sync" : "async"}
                        sizes="(max-width: 719px) 92vw, (max-width: 1199px) 45vw, 30vw"
                      />
                    )}
                  </TransitionLink>

                  <div className="catalog-card-body">
                    <div className="catalog-card-head">
                      <h2>
                        <TransitionLink href={`/catalogo/${item.slug}`}>{item.name}</TransitionLink>
                      </h2>
                      <div className="swatch-row" aria-label="Cores de referência">
                        {item.colors.map((c) => (
                          <span
                            key={c.id}
                            className="swatch-dot"
                            style={{ backgroundColor: c.hex }}
                            title={c.name}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="catalog-card-storages">{item.storageOptions.join(" · ")}</p>

                    <div className="catalog-card-commercial">
                      <strong className="catalog-card-price">{formatPrice(item.priceCents)}</strong>
                      <span className="catalog-card-avail">{formatAvailability(item.availability)}</span>
                    </div>

                    <div className="catalog-card-actions">
                      <TransitionLink href={`/catalogo/${item.slug}`} className="btn btn-dark catalog-btn-detail">
                        Ver detalhes <ArrowRight className="icon icon-sm arrow-move" />
                      </TransitionLink>
                      <button
                        type="button"
                        className="btn btn-ghost-dark catalog-btn-wa"
                        aria-label={`Consultar ${item.name} (${formatCondition(item.condition)}) pelo WhatsApp`}
                        onClick={() =>
                          openInquiry({
                            title: `Consultar ${item.name}`,
                            message: buildDeviceInquiryMessage({
                              item,
                              storage: item.storageOptions[0],
                              color: item.colors[0]?.name,
                            }),
                          })
                        }
                      >
                        <WhatsAppIcon className="icon icon-sm" />
                        <span>Consultar</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="catalog-empty">
            <h2>Nenhum aparelho encontrado com esses filtros.</h2>
            <p>
              Limpe os filtros ou fale diretamente com a equipe da {brand.name} para verificar modelos sob encomenda.
            </p>
            <div className="catalog-empty-actions">
              <button type="button" className="btn btn-dark" onClick={resetFilters}>
                Ver todos os modelos
              </button>
              <button
                type="button"
                className="btn btn-ghost-dark"
                onClick={() =>
                  openInquiry({
                    title: "Consultar modelo sob encomenda",
                    message: `Olá, ${brand.name}! Gostaria de verificar a disponibilidade de um modelo específico de iPhone.`,
                  })
                }
              >
                <WhatsAppIcon className="icon icon-sm" /> Consultar via WhatsApp
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

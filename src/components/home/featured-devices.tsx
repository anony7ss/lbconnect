"use client";
import Image from "next/image";
import { formatCondition, formatPrice, getFeaturedDevices } from "@/lib/catalog-utils";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowRight } from "@/components/ui/icons";

/**
 * Produtos em Destaque (estilo Brasa ProductSection + Sushi Deck):
 * - Cards brancos ultra-limpos sobre fundo cinza suave (#F5F5F7)
 * - Foto de estúdio com zoom suave no hover + botão circular que muda para azul verificado
 * - Dados 100% lidos de src/data/catalog.ts (zero invenção de preços/estoque)
 */
export function FeaturedDevices() {
  const devices = getFeaturedDevices();
  if (devices.length === 0) return null;

  return (
    <section id="destaques" className="sec sec-soft deck" data-nav="dark" data-theme-color="#EAECEF">
      <div className="container">
        <div className="sec-head">
          <h2 className="sec-title" data-split>
            Escolha seu
            <br />
            <em>próximo iPhone.</em>
          </h2>

          <TransitionLink href="/catalogo" className="text-link">
            Ver catálogo inteiro <ArrowRight />
          </TransitionLink>
        </div>

        <div className="pcard-grid">
          {devices.map((item, idx) => {
            const img = item.colors[0]?.images[0];
            return (
              <article key={item.slug} className="pcard" data-reveal={String(idx * 0.06)}>
                <div className="pcard-top">
                  <span className={`cond-pill cond-${item.condition}`}>{formatCondition(item.condition)}</span>
                  <TransitionLink
                    href={`/catalogo/${item.slug}`}
                    className="pcard-circle"
                    aria-label={`Ver ${item.name} (${formatCondition(item.condition)})`}
                  >
                    <ArrowRight className="icon icon-sm" />
                  </TransitionLink>
                </div>

                <TransitionLink
                  href={`/catalogo/${item.slug}`}
                  className="pcard-media"
                  aria-label={`Abrir detalhes de ${item.name}`}
                >
                  {img && (
                    <Image
                      src={img}
                      alt={`${item.name} — ${formatCondition(item.condition)}`}
                      width={760}
                      height={950}
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 720px) 88vw, (max-width: 1180px) 44vw, 22vw"
                    />
                  )}
                </TransitionLink>

                <div className="pcard-foot">
                  <h3>
                    <TransitionLink href={`/catalogo/${item.slug}`}>{item.name}</TransitionLink>
                  </h3>
                  <p className="pcard-meta">{item.storageOptions.join(" · ")}</p>
                  <strong className="pcard-price">{formatPrice(item.priceCents)}</strong>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

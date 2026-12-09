"use client";
import { useState } from "react";
import Image from "next/image";
import { brand } from "@/config/brand";
import type { CatalogItem } from "@/types/catalog";
import {
  buildDeviceInquiryMessage,
  formatAvailability,
  formatCondition,
  formatPrice,
} from "@/lib/catalog-utils";
import { TransitionLink } from "@/providers/transition-provider";
import { useInquiry } from "@/providers/inquiry-provider";
import { ShareButton } from "./share-button";
import { Device3DViewer } from "./device-3d-viewer";
import { WaveDivider } from "@/components/ui/wave-divider";
import { ArrowRight, CheckIcon, MapPin, WhatsAppIcon } from "@/components/ui/icons";

interface DeviceDetailProps {
  item: CatalogItem;
  related: CatalogItem[];
}

export function DeviceDetail({ item, related }: DeviceDetailProps) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedStorage, setSelectedStorage] = useState(item.storageOptions[0] ?? "");
  const { openInquiry } = useInquiry();

  const currentColor = item.colors[selectedColorIdx] ?? item.colors[0];
  const fallbackImg = currentColor?.images[0] ?? "/images/catalog/iphone-15-pro-back-cutout.webp";

  const handleConsult = () => {
    const pageUrl = typeof window !== "undefined" ? window.location.href : undefined;
    openInquiry({
      title: `Consultar ${item.name}`,
      message: buildDeviceInquiryMessage({
        item,
        storage: selectedStorage,
        color: currentColor?.name,
        url: pageUrl,
      }),
    });
  };

  return (
    <>
      <section className="detail-sec sec sec-white" data-nav="dark" data-theme-color="#FFFFFF">
        <div className="container">
          <nav className="breadcrumb" aria-label="Navegação estrutural">
            <TransitionLink href="/">Início</TransitionLink>
            <span aria-hidden="true">/</span>
            <TransitionLink href="/catalogo">Catálogo</TransitionLink>
            <span aria-hidden="true">/</span>
            <span aria-current="page">
              {item.name} · {formatCondition(item.condition)}
            </span>
          </nav>

          <div className="detail-grid">
            <div className="detail-gallery">
              <Device3DViewer
                model3d={item.model3d ?? "iphone-15-pro"}
                colorId={currentColor?.id ?? "titanio-preto"}
                colorName={currentColor?.name ?? "Titânio Preto"}
                colorHex={currentColor?.hex ?? "#1F1F21"}
                deviceName={item.name}
                fallbackImage={fallbackImg}
              />
              <p className="detail-demo-note" role="note">
                <span className="catalog-demo-dot" aria-hidden="true" />
                <span>
                  Modelo 3D demonstrativo para referência visual de formato e cores. Disponibilidade, acabamento real e
                  estado do aparelho são confirmados pela equipe {brand.name}.
                </span>
              </p>
            </div>

            <div className="detail-info">
              <div className="detail-info-sticky">
                <div className="detail-tags">
                  <span className={`cond-pill cond-${item.condition}`}>{formatCondition(item.condition)}</span>
                  <span className="detail-avail">{formatAvailability(item.availability)}</span>
                </div>

                <h1 className="detail-title">{item.name}</h1>
                <p className="detail-desc">{item.description}</p>

                <div className="detail-price-box">
                  <strong className="detail-price">{formatPrice(item.priceCents)}</strong>
                  <span>
                    {item.conditionSummary ??
                      "Consulte disponibilidade, cores e condições atualizadas diretamente com nossa equipe."}
                  </span>
                </div>

                <div className="detail-selector">
                  <span className="detail-selector-label">Armazenamento</span>
                  <div className="detail-chips" role="radiogroup" aria-label="Escolher armazenamento">
                    {item.storageOptions.map((st) => (
                      <button
                        key={st}
                        type="button"
                        role="radio"
                        aria-checked={selectedStorage === st}
                        className={`detail-chip${selectedStorage === st ? " is-on" : ""}`}
                        onClick={() => setSelectedStorage(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="detail-selector">
                  <span className="detail-selector-label">
                    Cor no 3D: <strong>{currentColor?.name}</strong>
                  </span>
                  <div className="detail-colors" role="radiogroup" aria-label="Escolher cor">
                    {item.colors.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={idx === selectedColorIdx}
                        aria-label={c.name}
                        className={`detail-color-btn${idx === selectedColorIdx ? " is-on" : ""}`}
                        onClick={() => setSelectedColorIdx(idx)}
                      >
                        <span className="swatch-dot-lg" style={{ backgroundColor: c.hex }} />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="detail-actions">
                  <button type="button" className="btn btn-dark detail-cta-main" onClick={handleConsult}>
                    <WhatsAppIcon className="icon icon-sm" /> Consultar pelo WhatsApp
                  </button>
                  <ShareButton
                    title={`${item.name} (${formatCondition(item.condition)}) — ${brand.name}`}
                    text={`Confira ${item.name} (${formatCondition(item.condition)}) na ${brand.name}.`}
                  />
                </div>

                <div className="detail-highlights">
                  <span className="detail-selector-label">Destaques</span>
                  <ul>
                    {item.highlights.map((h) => (
                      <li key={h}>
                        <CheckIcon className="icon icon-sm" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="detail-store-note">
                  <MapPin className="icon icon-sm" />
                  <span>
                    Atendimento presencial e retirada em <strong>{brand.fullAddress}</strong> · Desde{" "}
                    {brand.foundedYear}.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <>
          <WaveDivider bg="#FFFFFF" fill="#EAECEF" dir="left" />
          <section className="sec sec-soft detail-related" data-nav="dark" data-theme-color="#EAECEF">
            <div className="container">
              <div className="sec-head">
                <h2 className="sec-title">
                  Outras opções do <em>catálogo.</em>
                </h2>
                <TransitionLink href="/catalogo" className="text-link">
                  Ver catálogo completo <ArrowRight />
                </TransitionLink>
              </div>

              <div className="catalog-grid">
                {related.map((rel) => {
                  const img = rel.colors[0]?.images[0];
                  return (
                    <article key={rel.slug} className="catalog-card">
                      <div className="catalog-card-top">
                        <span className={`cond-pill cond-${rel.condition}`}>{formatCondition(rel.condition)}</span>
                        <span className="catalog-card-family">{rel.family}</span>
                      </div>
                      <TransitionLink href={`/catalogo/${rel.slug}`} className="catalog-card-media">
                        {img && (
                          <Image
                            src={img}
                            alt={`${rel.name} (${formatCondition(rel.condition)})`}
                            width={760}
                            height={950}
                            sizes="(max-width: 719px) 92vw, 30vw"
                          />
                        )}
                      </TransitionLink>
                      <div className="catalog-card-body">
                        <div className="catalog-card-head">
                          <h3>
                            <TransitionLink href={`/catalogo/${rel.slug}`}>{rel.name}</TransitionLink>
                          </h3>
                        </div>
                        <p className="catalog-card-storages">{rel.storageOptions.join(" · ")}</p>
                        <div className="catalog-card-commercial">
                          <strong className="catalog-card-price">{formatPrice(rel.priceCents)}</strong>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
          <WaveDivider bg="#EAECEF" fill="#0A0A0A" dir="right" />
        </>
      ) : (
        <WaveDivider bg="#FFFFFF" fill="#0A0A0A" dir="left" />
      )}
    </>
  );
}

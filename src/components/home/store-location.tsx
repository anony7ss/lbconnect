"use client";
import { useState } from "react";
import { brand, formatPhone } from "@/config/brand";
import { useInquiry } from "@/providers/inquiry-provider";
import { BrandLogo } from "@/components/chrome/brand-logo";
import { ArrowUpRight, InstagramIcon, MapPin, WhatsAppIcon } from "@/components/ui/icons";

/**
 * Localização & Loja Física (Porto Alegre):
 * Ultra-limpo em fundo branco (#FFFFFF) com Google Maps carregado estritamente sob clique.
 */
export function StoreLocation() {
  const [mapLoaded, setMapLoaded] = useState(false);
  const { openInquiry } = useInquiry();

  return (
    <section id="localizacao" className="sec sec-white location" data-nav="dark" data-theme-color="#FFFFFF">
      <div className="container location-grid">
        <div className="location-copy">
          <h2 className="sec-title" data-split>
            Visite a <br />
            <em>{brand.name}.</em>
          </h2>
          <p className="location-lead" data-reveal>
            Conheça os aparelhos de perto e converse com nossa equipe. Atendimento presencial em Porto Alegre desde{" "}
            {brand.foundedYear}.
          </p>

          <dl className="location-dl" data-reveal="0.06">
            <div>
              <dt>Endereço</dt>
              <dd>{brand.fullAddress}</dd>
            </div>
            {brand.hours && (
              <div>
                <dt>Horários</dt>
                <dd>{brand.hours}</dd>
              </div>
            )}
            {brand.whatsapp && (
              <div>
                <dt>WhatsApp</dt>
                <dd>
                  <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener noreferrer">
                    {formatPhone(brand.whatsapp)}
                  </a>
                </dd>
              </div>
            )}
            {brand.instagramUrl && (
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer">
                    <InstagramIcon className="icon icon-sm" /> {brand.instagramHandle ?? "Perfil oficial"}
                  </a>
                </dd>
              </div>
            )}
            {brand.email && (
              <div>
                <dt>E-mail</dt>
                <dd>
                  <a href={`mailto:${brand.email}`}>{brand.email}</a>
                </dd>
              </div>
            )}
          </dl>

          <div className="location-actions" data-reveal="0.12">
            <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-dark">
              <MapPin className="icon icon-sm" /> Traçar rota <ArrowUpRight className="icon icon-sm" />
            </a>

            <button
              type="button"
              className="btn btn-ghost-dark"
              onClick={() =>
                openInquiry({
                  title: "Agendar visita ou consultar atendimento",
                  message: `Olá, ${brand.name}! Gostaria de confirmar horários e atendimento na loja da Av. Assis Brasil, 3982.`,
                })
              }
            >
              <WhatsAppIcon className="icon icon-sm" /> Falar no WhatsApp
            </button>
          </div>
        </div>

        <div className="location-media" data-clip>
          {mapLoaded ? (
            <iframe
              title={`Mapa — ${brand.name}, ${brand.fullAddress}`}
              src={brand.mapsEmbed}
              className="location-iframe"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="location-card">
              <div className="location-card-content">
                <BrandLogo tone="light" variant="vertical" className="location-logo" />
                <strong className="location-card-addr">{brand.fullAddress}</strong>
                <button type="button" className="btn btn-light" onClick={() => setMapLoaded(true)}>
                  <MapPin className="icon icon-sm" /> Carregar mapa interativo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

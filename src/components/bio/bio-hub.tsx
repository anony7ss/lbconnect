"use client";
import { useState } from "react";
import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { BrandLogo } from "@/components/chrome/brand-logo";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  ShareIcon,
  StarFilledIcon,
  UsersGroupIcon,
  WhatsAppIcon,
} from "@/components/ui/icons";
import { Bio3DMini } from "./bio-3d-mini";
import { BioShareDialog } from "./bio-share-dialog";

/**
 * Página /bio (Links Oficiais LB CONNECT):
 * - 100% P&B ultra-clean, tela única fixa (100dvh, sem rolagem)
 * - Desktop: 2 colunas equilibradas (iPhone 3D grande à esquerda + links oficiais à direita, zero espaço vazio)
 * - Mobile: coluna única justa com iPhone 3D bem preenchido + 4 pílulas + rodapé compacto
 */
export function BioHub() {
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  const openShare = () => {
    setShareUrl(typeof window !== "undefined" ? window.location.href : "");
    setShareOpen(true);
  };

  return (
    <section className="bio-page" data-nav="dark" data-theme-color="#FFFFFF">
      <div className="bio-container">
        <h1 className="sr-only">
          {brand.name} — {brand.slogan}
        </h1>

        {/* Topo minimalista idêntico à linguagem do site */}
        <div className="bio-top">
          <TransitionLink href="/" className="bio-brand-link" aria-label={`${brand.name} — ir para o site oficial`}>
            <BrandLogo tone="dark" variant="horizontal" />
          </TransitionLink>

          <div className="bio-top-actions">
            <TransitionLink href="/" className="bio-util-btn">
              Site
            </TransitionLink>
            <button
              type="button"
              className="bio-util-btn bio-util-icon"
              onClick={openShare}
              aria-label="Compartilhar página e ver QR Code"
              title="Compartilhar e QR Code"
            >
              <ShareIcon className="icon icon-sm" />
            </button>
          </div>
        </div>

        {/* Corpo principal: 2 colunas equilibradas no Desktop / pilha justa no Mobile */}
        <div className="bio-main">
          <div className="bio-visual">
            <Bio3DMini />
          </div>

          <div className="bio-panel">
            <div className="bio-intro">
              <p className="bio-slogan">{brand.slogan}</p>
              <p className="bio-addr">{brand.fullAddress}</p>
            </div>

            <nav className="bio-links" aria-label="Links principais da LB CONNECT">
              <a
                href={brand.whatsappBuyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bio-pill bio-pill-primary"
              >
                <span className="bio-pill-ic" aria-hidden="true">
                  <WhatsAppIcon className="icon icon-sm" />
                </span>
                <span className="bio-pill-body">
                  <span className="bio-pill-title">Compre pelo WhatsApp</span>
                  <span className="bio-pill-sub">Atendimento personalizado · Porto Alegre</span>
                </span>
                <span className="bio-pill-go" aria-hidden="true">
                  <ArrowUpRight className="icon icon-sm" />
                </span>
              </a>

              <a href={brand.vipGroupUrl} target="_blank" rel="noopener noreferrer" className="bio-pill">
                <span className="bio-pill-ic" aria-hidden="true">
                  <UsersGroupIcon className="icon icon-sm" />
                </span>
                <span className="bio-pill-body">
                  <span className="bio-pill-title">Entre no Grupo VIP</span>
                  <span className="bio-pill-sub">Comunidade WhatsApp · Acesso gratuito</span>
                </span>
                <span className="bio-pill-go" aria-hidden="true">
                  <ArrowUpRight className="icon icon-sm" />
                </span>
              </a>

              <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" className="bio-pill">
                <span className="bio-pill-ic" aria-hidden="true">
                  <MapPin className="icon icon-sm" />
                </span>
                <span className="bio-pill-body">
                  <span className="bio-pill-title">Localização — Maps</span>
                  <span className="bio-pill-sub">Av. Assis Brasil, 3982 · Jardim Lindóia</span>
                </span>
                <span className="bio-pill-go" aria-hidden="true">
                  <ArrowUpRight className="icon icon-sm" />
                </span>
              </a>

              <a href={brand.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="bio-pill">
                <span className="bio-pill-ic" aria-hidden="true">
                  <StarFilledIcon className="icon icon-sm" />
                </span>
                <span className="bio-pill-body">
                  <span className="bio-pill-title">Nos avalie no Google</span>
                  <span className="bio-pill-sub">Conte como foi sua experiência na loja</span>
                </span>
                <span className="bio-pill-go" aria-hidden="true">
                  <ArrowUpRight className="icon icon-sm" />
                </span>
              </a>
            </nav>

            <div className="bio-catalog-row">
              <TransitionLink href="/catalogo" className="text-link">
                Explorar catálogo de iPhones <ArrowRight />
              </TransitionLink>
            </div>
          </div>
        </div>

        <footer className="bio-foot">
          <nav className="bio-foot-links" aria-label="Atalhos institucionais">
            <TransitionLink href="/">Início</TransitionLink>
            <TransitionLink href="/assistencia">Assistência</TransitionLink>
            <TransitionLink href="/sobre">Sobre</TransitionLink>
            <TransitionLink href="/termos">Termos</TransitionLink>
          </nav>
          <p className="bio-foot-copy">
            © {brand.foundedYear}–{Math.max(2026, new Date().getFullYear())} {brand.name} · {brand.city} · Todos os
            direitos reservados.
          </p>
        </footer>
      </div>

      <BioShareDialog open={shareOpen} shareUrl={shareUrl} onClose={() => setShareOpen(false)} />
    </section>
  );
}

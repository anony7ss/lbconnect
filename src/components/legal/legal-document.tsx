"use client";
import { useEffect, useState, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { scrollToId } from "@/lib/gsap";
import { TransitionLink } from "@/providers/transition-provider";
import { WaveDivider } from "@/components/ui/wave-divider";

export interface LegalArticle {
  id: string;
  number: string;
  shortLabel: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  note?: string;
}

export type LegalDocKey = "termos" | "privacidade" | "cookies";

interface LegalDocumentProps {
  activeDoc: LegalDocKey;
  titlePrefix: string;
  titleHighlight: string;
  lead: string;
  legalBasis: string;
  updatedLabel: string;
  articles: LegalArticle[];
  beforeArticles?: ReactNode;
}

const LEGAL_TABS: { key: LegalDocKey; href: string; label: string }[] = [
  { key: "termos", href: "/termos", label: "Termos de Uso" },
  { key: "privacidade", href: "/privacidade", label: "Privacidade" },
  { key: "cookies", href: "/cookies", label: "Cookies" },
];

export function LegalDocument({
  activeDoc,
  titlePrefix,
  titleHighlight,
  lead,
  legalBasis,
  updatedLabel,
  articles,
  beforeArticles,
}: LegalDocumentProps) {
  const [activeId, setActiveId] = useState<string>(articles[0]?.id ?? "");

  useEffect(() => {
    const els = articles
      .map((a) => document.getElementById(a.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0 },
    );

    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [articles]);

  const jumpTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setActiveId(id);
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, "", `#${id}`);
    }
    scrollToId(id);
  };

  return (
    <>
      <section className="page-hero sec-white legal-hero" data-nav="dark" data-theme-color="#FFFFFF">
        <div className="container">
          <nav className="legal-tabs" aria-label="Documentos legais da LB CONNECT">
            {LEGAL_TABS.map((tab) => (
              <TransitionLink
                key={tab.key}
                href={tab.href}
                className={`legal-tab${tab.key === activeDoc ? " is-active" : ""}`}
                aria-current={tab.key === activeDoc ? "page" : undefined}
              >
                {tab.label}
              </TransitionLink>
            ))}
          </nav>

          <h1 className="page-title">
            {titlePrefix} <em>{titleHighlight}</em>
          </h1>
          <p className="page-hero-lead">{lead}</p>

          <dl className="legal-meta">
            <div>
              <dt>Responsável</dt>
              <dd>{brand.name}</dd>
            </div>
            <div>
              <dt>Sede física</dt>
              <dd>{brand.fullAddress}</dd>
            </div>
            <div>
              <dt>Base normativa</dt>
              <dd>{legalBasis}</dd>
            </div>
            <div>
              <dt>Vigência</dt>
              <dd>{updatedLabel}</dd>
            </div>
          </dl>
        </div>
      </section>

      <WaveDivider bg="#FFFFFF" fill="#EAECEF" dir="left" />

      <section className="sec sec-soft legal-body" data-nav="dark" data-theme-color="#EAECEF">
        <div className="container">
          {/* Atalho rápido horizontal de artigos (mobile + tablet) */}
          <nav className="legal-jump-strip" aria-label="Ir direto para um artigo">
            {articles.map((art) => (
              <a
                key={art.id}
                href={`#${art.id}`}
                className={`legal-jump-chip${activeId === art.id ? " is-active" : ""}`}
                onClick={(e) => jumpTo(e, art.id)}
              >
                {art.shortLabel}
              </a>
            ))}
          </nav>

          <div className="legal-layout">
            <aside className="legal-toc" aria-label="Índice de artigos">
              <div className="legal-toc-card">
                <span className="legal-toc-head">Índice de artigos ({articles.length})</span>
                <ol className="legal-toc-list">
                  {articles.map((art) => (
                    <li key={art.id}>
                      <a
                        href={`#${art.id}`}
                        className={`legal-toc-link${activeId === art.id ? " is-active" : ""}`}
                        onClick={(e) => jumpTo(e, art.id)}
                      >
                        <span className="legal-toc-num">{art.shortLabel}</span>
                        <span className="legal-toc-title">{art.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>

            <div className="legal-articles">
              {beforeArticles}

              {articles.map((art) => (
                <article key={art.id} id={art.id} className="legal-article">
                  <div className="legal-article-top">
                    <a
                      href={`#${art.id}`}
                      className="legal-art-badge"
                      aria-label={`Link direto para ${art.number}`}
                      onClick={(e) => jumpTo(e, art.id)}
                    >
                      {art.number}
                    </a>
                  </div>

                  <h2>{art.title}</h2>

                  <div className="legal-article-copy">
                    {art.paragraphs.map((text, idx) => (
                      <p key={idx}>{text}</p>
                    ))}
                  </div>

                  {art.bullets && art.bullets.length > 0 && (
                    <ul className="legal-bullets">
                      {art.bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  )}

                  {art.note && <p className="legal-note">{art.note}</p>}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <WaveDivider bg="#EAECEF" fill="#0A0A0A" dir="right" />
    </>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { customerReviews } from "@/data/reviews";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";

function StarIcon() {
  return (
    <svg viewBox="0 0 20 20" className="rev-star" aria-hidden="true">
      <path
        d="M10 1.6l2.52 5.12 5.66.82-4.09 3.99.97 5.63L10 14.5l-5.06 2.66.97-5.63-4.09-3.99 5.66-.82L10 1.6z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Avaliações reais de clientes no Google em carrossel interativo (Preto Puro #0A0A0A):
 * - Deslize nativo fluido no mobile + arraste com mouse e setas de navegação no desktop
 * - Barra de progresso sincronizada em tempo real + botão direto para ver todas as avaliações no Google
 */
export function ReviewsCarousel() {
  const railRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [dragging, setDragging] = useState(false);

  const dragState = useRef({ active: false, startX: 0, startScroll: 0 });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
      const pos = rail.scrollLeft;
      const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, pos / maxScroll)) : 1;

      setCanPrev((prev) => {
        const next = pos > 8;
        return prev === next ? prev : next;
      });
      setCanNext((prev) => {
        const next = pos < maxScroll - 8;
        return prev === next ? prev : next;
      });

      if (barRef.current) {
        const fill = 0.14 + ratio * 0.86;
        barRef.current.style.transform = `scaleX(${fill})`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(sync);
    };

    sync();
    rail.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      rail.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const stepBy = (dir: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.querySelector<HTMLElement>(".rev-card");
    const step = (card ? card.offsetWidth + 20 : rail.clientWidth * 0.78) * dir;
    rail.scrollBy({ left: step, behavior: "smooth" });
  };

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !railRef.current) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScroll: railRef.current.scrollLeft,
    };
    setDragging(true);
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !railRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    railRef.current.scrollLeft = dragState.current.startScroll - dx;
  };

  const stopDrag = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setDragging(false);
  };

  return (
    <section id="avaliacoes" className="sec sec-black reviews" data-nav="light" data-theme-color="#0A0A0A">
      <div className="container">
        <div className="rev-head">
          <div className="rev-head-copy">
            <h2 className="sec-title rev-title" data-split>
              <span className="rev-title-line">Quem compra,</span>
              <span className="rev-title-line">
                <em>recomenda.</em>
              </span>
            </h2>
            <p className="rev-lead" data-reveal>
              Relatos reais de clientes atendidos na {brand.name} em Porto Alegre e pelo WhatsApp.
            </p>
          </div>

          <div className="rev-controls" data-reveal="0.06">
            <div className="rev-arrows" role="group" aria-label="Navegar pelas avaliações">
              <button
                type="button"
                className="rev-arrow rev-arrow-prev"
                aria-label="Avaliação anterior"
                disabled={!canPrev}
                onClick={() => stepBy(-1)}
              >
                <ArrowRight className="icon icon-sm" />
              </button>
              <button
                type="button"
                className="rev-arrow"
                aria-label="Próxima avaliação"
                disabled={!canNext}
                onClick={() => stepBy(1)}
              >
                <ArrowRight className="icon icon-sm" />
              </button>
            </div>

            <a
              href={brand.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-light rev-google-btn"
            >
              Ver todas no Google <ArrowUpRight className="icon icon-sm" />
            </a>
          </div>
        </div>

        <div
          ref={railRef}
          className={`rev-rail${dragging ? " is-dragging" : ""}`}
          role="region"
          tabIndex={0}
          aria-label="Carrossel de avaliações de clientes no Google"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={stopDrag}
          onMouseLeave={stopDrag}
        >
          {customerReviews.map((review) => (
            <article key={review.id} className="rev-card">
              <div className="rev-card-top">
                <div className="rev-stars" role="img" aria-label="Avaliação positiva no Google">
                  {[0, 1, 2, 3, 4].map((n) => (
                    <StarIcon key={n} />
                  ))}
                </div>
                <span className="rev-source">{review.source}</span>
              </div>

              <p className="rev-quote">&ldquo;{review.quote}&rdquo;</p>

              <div className="rev-author">
                <span className="rev-avatar" aria-hidden="true">
                  {review.initials}
                </span>
                <div className="rev-author-meta">
                  <strong>{review.author}</strong>
                  <span>{review.dateLabel}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="rev-foot">
          <div className="rev-progress-track" aria-hidden="true">
            <span ref={barRef} className="rev-progress-fill" />
          </div>

          <a
            href={brand.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-light rev-google-mobile"
          >
            Ver todas no Google <ArrowUpRight className="icon icon-sm" />
          </a>
        </div>
      </div>
    </section>
  );
}

"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="not-found sec-white" data-nav="dark" data-theme-color="#FFFFFF">
      <div className="container not-found-inner">
        <h1 className="page-title">
          Algo saiu do <em>previsto.</em>
        </h1>
        <p className="page-hero-lead">Tente recarregar novamente para continuar navegando na LB CONNECT.</p>
        <div className="page-hero-actions">
          <button type="button" className="btn btn-dark" onClick={reset}>
            Tentar novamente
          </button>
        </div>
      </div>
    </section>
  );
}

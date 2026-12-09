import { TransitionLink } from "@/providers/transition-provider";
import { ArrowRight } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <section className="not-found sec-white" data-nav="dark" data-theme-color="#FFFFFF">
      <div className="container not-found-inner">
        <h1 className="page-title">
          Página não <em>encontrada.</em>
        </h1>
        <p className="page-hero-lead">
          O endereço acessado não existe ou foi atualizado. Volte ao início ou explore o catálogo de iPhones da LB
          CONNECT.
        </p>
        <div className="page-hero-actions">
          <TransitionLink href="/" className="btn btn-dark">
            Voltar ao início <ArrowRight className="icon icon-sm arrow-move" />
          </TransitionLink>
          <TransitionLink href="/catalogo" className="btn btn-ghost-dark">
            Explorar catálogo
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}

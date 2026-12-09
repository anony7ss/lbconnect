import { Suspense } from "react";
import { getAllDevices, getFamilies, getStorageOptions } from "@/lib/catalog-utils";
import { pageMetadata } from "@/lib/metadata";
import { CatalogExplorer } from "@/components/catalog/catalog-explorer";
import { WaveDivider } from "@/components/ui/wave-divider";

export const metadata = pageMetadata(
  "Catálogo de iPhones",
  "Explore iPhones novos e seminovos selecionados pela LB CONNECT em Porto Alegre. Filtre por modelo, condição e armazenamento e consulte pelo WhatsApp.",
  "/catalogo",
);

export default function CatalogoPage() {
  const items = getAllDevices();
  const families = getFamilies();
  const storages = getStorageOptions();

  return (
    <>
      <section className="page-hero sec-white" data-nav="dark" data-theme-color="#FFFFFF">
        <div className="container">
          <h1 className="page-title" data-split>
            Encontre o seu <em>iPhone.</em>
          </h1>
          <p className="page-hero-lead">
            Filtre por condição, linha ou capacidade e fale diretamente com nossa equipe em Porto Alegre para confirmar
            disponibilidade e condições atualizadas.
          </p>
        </div>
      </section>

      <WaveDivider bg="#FFFFFF" fill="#EAECEF" dir="left" />

      <Suspense fallback={<div className="sec sec-soft container">Carregando catálogo...</div>}>
        <CatalogExplorer items={items} families={families} storages={storages} />
      </Suspense>

      <WaveDivider bg="#EAECEF" fill="#0A0A0A" dir="right" />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import {
  formatCondition,
  getAllDevices,
  getDeviceBySlug,
  getRelatedDevices,
} from "@/lib/catalog-utils";
import { pageMetadata } from "@/lib/metadata";
import { DeviceDetail } from "@/components/catalog/device-detail";

export function generateStaticParams() {
  return getAllDevices().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getDeviceBySlug(slug);
  if (!item) return pageMetadata("Produto não encontrado", brand.description, "/catalogo");

  const label = `${item.name} (${formatCondition(item.condition)})`;
  return pageMetadata(label, item.description, `/catalogo/${item.slug}`);
}

export default async function DeviceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getDeviceBySlug(slug);
  if (!item) notFound();

  const related = getRelatedDevices(item, 3);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${item.name} (${formatCondition(item.condition)})`,
    description: item.description,
    brand: { "@type": "Brand", name: "Apple" },
    itemCondition:
      item.condition === "novo"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    ...(typeof item.priceCents === "number"
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "BRL",
            price: (item.priceCents / 100).toFixed(2),
            seller: { "@type": "Organization", name: brand.name },
          },
        }
      : {}),
  };

  return (
    <>
      <DeviceDetail item={item} related={related} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, "\\u003c") }}
      />
    </>
  );
}

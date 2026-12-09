import { buildWhatsAppUrl, brand } from "@/config/brand";
import { catalog } from "@/data/catalog";
import type { AvailabilityStatus, CatalogItem, DeviceCondition } from "@/types/catalog";

export function getAllDevices(): CatalogItem[] {
  return catalog;
}

export function getFeaturedDevices(): CatalogItem[] {
  const featured = catalog.filter((item) => item.featured);
  return featured.length > 0 ? featured : catalog.slice(0, 4);
}

export function getDeviceBySlug(slug: string): CatalogItem | undefined {
  return catalog.find((item) => item.slug === slug);
}

export function getRelatedDevices(current: CatalogItem, limit = 3): CatalogItem[] {
  return catalog
    .filter((item) => item.slug !== current.slug)
    .sort((a, b) => Number(b.family === current.family) - Number(a.family === current.family))
    .slice(0, limit);
}

export function getFamilies(): string[] {
  return Array.from(new Set(catalog.map((item) => item.family)));
}

export function getStorageOptions(): string[] {
  const order = ["64 GB", "128 GB", "256 GB", "512 GB", "1 TB", "2 TB"];
  const unique = Array.from(new Set(catalog.flatMap((item) => item.storageOptions)));
  return unique.sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

export function normalizeQuery(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function formatCondition(condition: DeviceCondition): string {
  return condition === "novo" ? "Novo" : "Seminovo";
}

export function formatAvailability(status?: AvailabilityStatus): string {
  if (status === "disponivel") return "Disponível";
  if (status === "esgotado") return "Indisponível no momento";
  return "Disponibilidade sob consulta";
}

export function formatPrice(priceCents?: number): string {
  if (typeof priceCents !== "number" || !Number.isFinite(priceCents)) {
    return "Valor sob consulta";
  }
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(priceCents / 100);
}

export function buildDeviceInquiryMessage(params: {
  item: CatalogItem;
  storage?: string;
  color?: string;
  url?: string;
}): string {
  const { item, storage, color, url } = params;
  const details = [formatCondition(item.condition), storage, color].filter(Boolean).join(" · ");
  const base = `Olá, ${brand.name}! Vi o ${item.name} (${details}) no site e gostaria de consultar disponibilidade e condições.`;
  return url ? `${base} ${url}` : base;
}

export function buildDeviceWhatsAppUrl(params: {
  item: CatalogItem;
  storage?: string;
  color?: string;
  url?: string;
}): string | undefined {
  return buildWhatsAppUrl(buildDeviceInquiryMessage(params));
}

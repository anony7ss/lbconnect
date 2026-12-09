import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { getAllDevices } from "@/lib/catalog-utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (brand.siteUrl ?? "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, priority: 1 },
    { url: `${base}/catalogo`, lastModified: now, priority: 0.9 },
    { url: `${base}/assistencia`, lastModified: now, priority: 0.8 },
    { url: `${base}/sobre`, lastModified: now, priority: 0.7 },
    { url: `${base}/bio`, lastModified: now, priority: 0.85 },
    { url: `${base}/privacidade`, lastModified: now, priority: 0.3 },
    { url: `${base}/termos`, lastModified: now, priority: 0.3 },
    { url: `${base}/cookies`, lastModified: now, priority: 0.3 },
  ];

  const deviceRoutes: MetadataRoute.Sitemap = getAllDevices().map((item) => ({
    url: `${base}/catalogo/${item.slug}`,
    lastModified: now,
    priority: 0.85,
  }));

  return [...staticRoutes, ...deviceRoutes];
}

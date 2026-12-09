import type { Metadata } from "next";
import { brand } from "@/config/brand";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: brand.siteUrl ? { canonical: path } : undefined,
    openGraph: {
      title: `${title} | ${brand.name}`,
      description,
      type: "website",
      locale: "pt_BR",
      siteName: brand.name,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${brand.name}`,
      description,
    },
  };
}

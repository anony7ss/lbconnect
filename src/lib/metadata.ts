import type { Metadata } from "next";
import { brand } from "@/config/brand";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  options?: { absoluteTitle?: boolean },
): Metadata {
  const fullTitle = options?.absoluteTitle ? title : `${title} | ${brand.name}`;
  return {
    title: options?.absoluteTitle ? { absolute: title } : title,
    description,
    alternates: brand.siteUrl ? { canonical: path } : undefined,
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
      locale: "pt_BR",
      siteName: brand.name,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}

import type { Viewport } from "next";
import { brand } from "@/config/brand";
import { pageMetadata } from "@/lib/metadata";
import { BioHub } from "@/components/bio/bio-hub";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export const metadata = pageMetadata(
  "Links Oficiais",
  `${brand.name} — ${brand.slogan} Compre pelo WhatsApp, entre no Grupo VIP, veja nossa localização no Maps ou avalie no Google.`,
  "/bio",
);

export default function BioPage() {
  return <BioHub />;
}

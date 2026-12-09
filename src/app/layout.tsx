import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { brand, isChristmasMode } from "@/config/brand";
import { TransitionProvider } from "@/providers/transition-provider";
import { InquiryProvider } from "@/providers/inquiry-provider";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { MotionSync } from "@/components/motion/motion-preference";
import { EditorialCursor } from "@/components/motion/editorial-cursor";
import { Preloader } from "@/components/motion/preloader";
import { ChristmasSnow } from "@/components/christmas/christmas-snow";
import { ThemeColor } from "@/components/chrome/theme-color";
import { Navbar } from "@/components/chrome/navbar";
import { Footer } from "@/components/chrome/footer";
import "./styles/globals.css";

const display = localFont({
  src: [{ path: "../fonts/chango-latin-400-normal.woff2", weight: "400", style: "normal" }],
  variable: "--font-display",
  display: "swap",
});

const body = localFont({
  src: [
    { path: "../fonts/bricolage-grotesque-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/bricolage-grotesque-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/bricolage-grotesque-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/bricolage-grotesque-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});

const fallbackUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl ?? fallbackUrl),
  title: {
    default: `${brand.name} — ${brand.slogan}`,
    template: `%s | ${brand.name}`,
  },
  description: brand.description,
  applicationName: brand.name,
  robots: brand.siteUrl ? { index: true, follow: true } : { index: false, follow: false },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "MobilePhoneStore",
    name: brand.name,
    slogan: brand.slogan,
    description: brand.description,
    foundingDate: String(brand.foundedYear),
    ...(brand.siteUrl ? { url: brand.siteUrl } : {}),
    ...(brand.whatsapp ? { telephone: `+${brand.whatsapp}` } : {}),
    ...(brand.email ? { email: brand.email } : {}),
    ...(brand.instagramUrl ? { sameAs: [brand.instagramUrl] } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: brand.address,
      addressLocality: "Porto Alegre",
      addressRegion: "RS",
      addressCountry: "BR",
    },
  };

  return (
    <html
      lang="pt-BR"
      data-motion="full"
      data-season={isChristmasMode ? "christmas" : undefined}
      className={`${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <body>
        <MotionSync />
        <Preloader />
        <ChristmasSnow />
        <ThemeColor />
        <EditorialCursor />
        <InquiryProvider>
          <TransitionProvider>
            <SmoothScroll>
              <Navbar />
              <main id="main" tabIndex={-1}>
                {children}
              </main>
              <Footer />
            </SmoothScroll>
          </TransitionProvider>
        </InquiryProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}

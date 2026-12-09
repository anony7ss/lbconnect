import { brand } from "@/config/brand";
import { pageMetadata } from "@/lib/metadata";
import { Home3DProvider } from "@/components/three/home-3d-context";
import { Home3DTraveler } from "@/components/three/home-3d-traveler";
import { WaveDivider } from "@/components/ui/wave-divider";
import { Hero } from "@/components/home/hero";
import { MarqueeStrip } from "@/components/home/marquee-strip";
import { Manifesto } from "@/components/home/manifesto";
import { FeaturedDevices } from "@/components/home/featured-devices";
import { ExperiencePillars } from "@/components/home/experience-pillars";
import { AppleUniverse } from "@/components/home/apple-universe";
import { TechnicalCare } from "@/components/home/technical-care";
import { StoreLocation } from "@/components/home/store-location";
import { ReviewsCarousel } from "@/components/home/reviews-carousel";
import { FinalCta } from "@/components/home/final-cta";

export const metadata = pageMetadata(
  `${brand.name} — ${brand.slogan}`,
  "iPhones novos e seminovos selecionados, produtos Apple, assistência técnica e atendimento personalizado em Porto Alegre.",
  "/",
  { absoluteTitle: true },
);

export default function HomePage() {
  return (
    <Home3DProvider>
      <Home3DTraveler />
      <Hero />
      <WaveDivider bg="#FFFFFF" fill="#0A0A0A" dir="left" />
      <MarqueeStrip />
      <WaveDivider bg="#0A0A0A" fill="#FFFFFF" dir="right" flip />
      <Manifesto />
      <WaveDivider bg="#FFFFFF" fill="#EAECEF" dir="left" />
      <FeaturedDevices />
      <WaveDivider bg="#EAECEF" fill="#0A0A0A" dir="right" />
      <ExperiencePillars />
      <WaveDivider bg="#0A0A0A" fill="#FFFFFF" dir="left" flip />
      <AppleUniverse />
      <WaveDivider bg="#FFFFFF" fill="#0A0A0A" dir="right" />
      <TechnicalCare />
      <WaveDivider bg="#0A0A0A" fill="#FFFFFF" dir="left" flip />
      <StoreLocation />
      <WaveDivider bg="#FFFFFF" fill="#0A0A0A" dir="right" />
      <ReviewsCarousel />
      <WaveDivider bg="#0A0A0A" fill="#EAECEF" dir="left" flip />
      <FinalCta />
      <WaveDivider bg="#EAECEF" fill="#0A0A0A" dir="right" />
    </Home3DProvider>
  );
}

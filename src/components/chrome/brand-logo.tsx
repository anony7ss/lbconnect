import Image from "next/image";
import { isChristmasMode } from "@/config/brand";
import { SantaHat } from "@/components/christmas/santa-hat";

interface BrandLogoProps {
  tone?: "light" | "dark";
  variant?: "horizontal" | "vertical";
  className?: string;
}

/**
 * Logo oficial da LB CONNECT sem distorção e sem subtítulos extras.
 * - tone="dark": versão preta + selo azul #0A83CD para fundo branco/claro
 * - tone="light": versão branca + selo azul #0A83CD para fundo preto/escuro
 * - Quando NEXT_PUBLIC_CHRISTMAS_MODE está ativo, aplica o gorro de Natal sobre a maçã sem alterar os PNGs oficiais.
 */
export function BrandLogo({ tone = "dark", variant = "horizontal", className = "" }: BrandLogoProps) {
  if (variant === "vertical") {
    const src = tone === "light" ? "/brand/lb-connect-logo-dark.png" : "/brand/lb-connect-logo-light.png";
    return (
      <span className={`brand-vertical ${className}`.trim()}>
        <Image src={src} alt="LB CONNECT" width={150} height={203} priority={false} />
        {isChristmasMode && <SantaHat className="santa-hat-vertical" />}
      </span>
    );
  }

  const markSrc = tone === "light" ? "/brand/lb-connect-mark-dark.png" : "/brand/lb-connect-mark-light.png";
  return (
    <span className={`brand-lockup ${className}`.trim()}>
      <span className="brand-emblem">
        <Image src={markSrc} alt="" width={30} height={35} priority />
        {isChristmasMode && <SantaHat className="santa-hat-nav" />}
      </span>
      <span className="brand-word-main">LB CONNECT</span>
    </span>
  );
}

import { z } from "zod";

const clean = (v: string | undefined) => {
  const t = v?.trim();
  return t ? t : undefined;
};

const parse = <T,>(schema: z.ZodType<T>, v: string | undefined) => {
  const r = schema.safeParse(clean(v));
  return r.success ? r.data : undefined;
};

const defaultWhatsapp = "5551997221881";
const whatsapp = parse(z.string().regex(/^[1-9]\d{9,14}$/), process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ?? defaultWhatsapp;
const siteUrl = parse(z.url(), process.env.NEXT_PUBLIC_SITE_URL);
const email = parse(z.email(), process.env.NEXT_PUBLIC_CONTACT_EMAIL);
const instagramUrl = parse(
  z.url().refine((u) => /(^|\.)instagram\.com$/.test(new URL(u).hostname)),
  process.env.NEXT_PUBLIC_INSTAGRAM_URL,
);
const instagramHandle = clean(process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE);
const hours = clean(process.env.NEXT_PUBLIC_OPENING_HOURS);
const rawChristmas = clean(process.env.NEXT_PUBLIC_CHRISTMAS_MODE)?.toLowerCase();

/**
 * Modo Natal controlado por variável de ambiente (`NEXT_PUBLIC_CHRISTMAS_MODE`).
 * Ativado por padrão agora; para desativar e voltar 100% ao visual normal,
 * defina `NEXT_PUBLIC_CHRISTMAS_MODE=false` no `.env.local` ou na Vercel.
 */
export const isChristmasMode =
  rawChristmas === undefined ? true : !["false", "0", "off", "no"].includes(rawChristmas);

const defaultWhatsappBuyUrl =
  "https://api.whatsapp.com/send/?phone=5551997221881&text=Ol%C3%A1%2C+vim+atrav%C3%A9s+do+link+e+quero+fazer+uma+compra%21+&type=phone_number&app_absent=0";
const defaultVipGroupUrl = "https://chat.whatsapp.com/Dv46V1TGSoM5emPD4MGNtq?mode=gi_t";
const defaultMapsUrl =
  "https://www.google.com/maps/place/Av.+Assis+Brasil,+3982+-+Jardim+Lind%C3%B3ia,+Porto+Alegre+-+RS,+91010-004/@-30.0098643,-51.1492248,17z/data=!3m1!4b1!4m6!3m5!1s0x951977064a388913:0xda9a3491bd75ac23!8m2!3d-30.0098643!4d-51.1466499!16s%2Fg%2F11thxkkqsm?entry=tts&g_ep=EgoyMDI0MDcxNy4wKgBIAVAD";
const defaultGoogleReviewsUrl =
  "https://www.google.com/maps/place//data=!4m3!3m2!1s0x9519770057ca14bf:0x2a7250ea08f99f7e!12e1?source=g.page.m._&laa=merchant-review-solicitation";
const defaultMapsEmbed =
  "https://maps.google.com/maps?q=Avenida+Assis+Brasil,+3982,+Porto+Alegre,+RS&t=&z=16&ie=UTF8&iwloc=&output=embed";

const whatsappBuyUrl = parse(z.url(), process.env.NEXT_PUBLIC_WHATSAPP_BUY_URL) ?? defaultWhatsappBuyUrl;
const vipGroupUrl = parse(z.url(), process.env.NEXT_PUBLIC_VIP_GROUP_URL) ?? defaultVipGroupUrl;
const mapsUrl = parse(z.url(), process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL) ?? defaultMapsUrl;
const googleReviewsUrl = parse(z.url(), process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL) ?? defaultGoogleReviewsUrl;
const mapsEmbed =
  parse(
    z.url().refine((u) => new URL(u).hostname.endsWith("google.com")),
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED,
  ) ?? defaultMapsEmbed;

/**
 * Fonte única de verdade da LB CONNECT.
 * Apenas fatos confirmados possuem valores padrão; dados opcionais não fornecidos ficam `undefined`
 * e a interface os omite com elegância (zero dados fictícios).
 */
export const brand = {
  name: "LB CONNECT",
  slogan: "Proporcionando conquistas desde 2019.",
  foundedYear: 2019,
  address: "Avenida Assis Brasil, 3982",
  city: "Porto Alegre, RS",
  fullAddress: "Avenida Assis Brasil, 3982 — Porto Alegre, RS",
  description:
    "LB CONNECT — iPhones novos e seminovos, produtos Apple, assistência técnica e atendimento personalizado em Porto Alegre desde 2019.",
  siteUrl,
  whatsapp,
  whatsappBuyUrl,
  vipGroupUrl,
  email,
  hours,
  instagramUrl,
  instagramHandle,
  mapsUrl,
  googleReviewsUrl,
  mapsEmbed,
} as const;

export const hasWhatsApp = Boolean(brand.whatsapp);

export function buildWhatsAppUrl(message: string): string | undefined {
  if (!brand.whatsapp) return undefined;
  return `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function formatPhone(raw: string): string {
  const local = raw.startsWith("55") ? raw.slice(2) : raw;
  if (/^\d{10,11}$/.test(local)) {
    return `(${local.slice(0, 2)}) ${local.slice(2, -4)}-${local.slice(-4)}`;
  }
  return `+${raw}`;
}

export const navigation = [
  { href: "/", label: "Início" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/assistencia", label: "Assistência" },
  { href: "/sobre", label: "Sobre" },
  { href: "/#localizacao", label: "Localização" },
] as const;

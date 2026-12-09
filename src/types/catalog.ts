import { z } from "zod";

export const deviceConditionSchema = z.enum(["novo", "seminovo"]);
export const availabilityStatusSchema = z.enum(["disponivel", "sob-consulta", "esgotado"]);
export const productCategorySchema = z.enum(["iphone", "acessorio", "apple"]);

export const colorVariantSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  images: z.array(z.string().min(1)).min(1),
});

export const catalogItemSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  family: z.string().min(1),
  category: productCategorySchema,
  condition: deviceConditionSchema,
  featured: z.boolean().optional(),
  storageOptions: z.array(z.string().min(1)).min(1),
  colors: z.array(colorVariantSchema).min(1),
  priceCents: z.number().int().positive().optional(),
  availability: availabilityStatusSchema.optional(),
  conditionSummary: z.string().optional(),
  highlights: z.array(z.string().min(1)).min(1),
  description: z.string().min(1),
});

export type DeviceCondition = z.infer<typeof deviceConditionSchema>;
export type AvailabilityStatus = z.infer<typeof availabilityStatusSchema>;
export type ProductCategory = z.infer<typeof productCategorySchema>;
export type ColorVariant = z.infer<typeof colorVariantSchema>;
export type CatalogItem = z.infer<typeof catalogItemSchema>;

export interface ExperiencePillar {
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export interface EcosystemBlock {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  href: string;
  ctaLabel: string;
  confirmed: boolean;
}

export interface AssistanceItem {
  index: string;
  title: string;
  description: string;
}

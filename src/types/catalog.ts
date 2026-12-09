import { z } from "zod";

export const deviceConditionSchema = z.enum(["novo", "seminovo"]);
export const availabilityStatusSchema = z.enum(["disponivel", "sob-consulta", "esgotado"]);
export const productCategorySchema = z.enum(["iphone", "acessorio", "apple"]);
export const device3DModelSchema = z.enum([
  "iphone-11",
  "iphone-12-pro",
  "iphone-13-pro-max",
  "iphone-14-pro",
  "iphone-15-pro",
  "iphone-16-pro-max",
  "iphone-17-pro",
  "iphone-18-pro-max",
  "iphone-duo",
]);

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
  model3d: device3DModelSchema.optional(),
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
export type Device3DModel = z.infer<typeof device3DModelSchema>;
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

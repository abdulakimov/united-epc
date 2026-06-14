import { z } from "zod";

export const SpecSchema = z.object({
  key_uz: z.string().default(""),
  key_ru: z.string().default(""),
  value_uz: z.string().default(""),
  value_ru: z.string().default(""),
});

export const ProductImageSchema = z.object({
  cloudinary_public_id: z.string().min(1),
  url: z.string().url(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  alt_uz: z.string().optional().nullable(),
  alt_ru: z.string().optional().nullable(),
  is_primary: z.boolean().default(false),
  sort: z.number().int().default(0),
});

export const ProductInputSchema = z.object({
  name_uz: z.string().min(1, "Nom (UZ) majburiy"),
  name_ru: z.string().min(1, "Nom (RU) majburiy"),
  slug: z.string().min(1, "Slug majburiy").regex(/^[a-z0-9-]+$/, "Faqat kichik harf, raqam va tire"),
  description_uz: z.string().optional().nullable(),
  description_ru: z.string().optional().nullable(),
  category_id: z.string().uuid().optional().nullable(),
  brand_id: z.string().uuid().optional().nullable(),
  sku: z.string().optional().nullable(),
  price_on_request: z.boolean().default(true),
  price: z.number().nonnegative().optional().nullable(),
  currency: z.string().default("UZS"),
  specs: z.array(SpecSchema).default([]),
  in_stock: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  seo_title_uz: z.string().optional().nullable(),
  seo_title_ru: z.string().optional().nullable(),
  seo_description_uz: z.string().optional().nullable(),
  seo_description_ru: z.string().optional().nullable(),
  images: z.array(ProductImageSchema).default([]),
});

export type ProductInput = z.infer<typeof ProductInputSchema>;
export type SpecInput = z.infer<typeof SpecSchema>;
export type ProductImageInput = z.infer<typeof ProductImageSchema>;

// Categories / Brands (shared shape, logo vs image handled by caller)
export const CategoryInputSchema = z.object({
  name_uz: z.string().min(1),
  name_ru: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  description_uz: z.string().optional().nullable(),
  description_ru: z.string().optional().nullable(),
  image_public_id: z.string().optional().nullable(),
  image_url: z.string().url().optional().nullable(),
  parent_id: z.string().uuid().optional().nullable(),
  show_in_menu: z.boolean().default(true),
  sort: z.number().int().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});
export type CategoryInput = z.infer<typeof CategoryInputSchema>;

export const BrandInputSchema = z.object({
  name_uz: z.string().min(1),
  name_ru: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  description_uz: z.string().optional().nullable(),
  description_ru: z.string().optional().nullable(),
  logo_public_id: z.string().optional().nullable(),
  logo_url: z.string().url().optional().nullable(),
  website: z.string().url().optional().nullable().or(z.literal("")),
  show_in_menu: z.boolean().default(true),
  sort: z.number().int().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});
export type BrandInput = z.infer<typeof BrandInputSchema>;

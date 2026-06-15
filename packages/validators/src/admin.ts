import { z } from "zod";

export const SpecSchema = z.object({
  key_uz: z.string().default(""),
  key_ru: z.string().default(""),
  value_uz: z.string().default(""),
  value_ru: z.string().default(""),
});

export const ProductImageSchema = z.object({
  cloudinary_public_id: z.string().min(1).max(255),
  url: z.string().url().max(500),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  alt_uz: z.string().max(255).optional().nullable(),
  alt_ru: z.string().max(255).optional().nullable(),
  is_primary: z.boolean().default(false),
  sort: z.number().int().default(0),
});

export const ProductInputSchema = z.object({
  name_uz: z.string().min(1, "Nom (UZ) majburiy").max(500),
  name_ru: z.string().min(1, "Nom (RU) majburiy").max(500),
  slug: z.string().min(1, "Slug majburiy").max(500).regex(/^[a-z0-9-]+$/, "Faqat kichik harf, raqam va tire"),
  description_uz: z.string().optional().nullable(),
  description_ru: z.string().optional().nullable(),
  category_id: z.string().uuid().optional().nullable(),
  brand_id: z.string().uuid().optional().nullable(),
  sku: z.string().max(100).optional().nullable(),
  price_on_request: z.boolean().default(true),
  price: z.number().nonnegative().optional().nullable(),
  currency: z.string().max(10).default("UZS"),
  specs: z.array(SpecSchema).default([]),
  in_stock: z.boolean().default(true),
  stock_quantity: z.number().int().nonnegative().optional().nullable(),
  is_featured: z.boolean().default(false),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  seo_title_uz: z.string().max(255).optional().nullable(),
  seo_title_ru: z.string().max(255).optional().nullable(),
  seo_description_uz: z.string().max(500).optional().nullable(),
  seo_description_ru: z.string().max(500).optional().nullable(),
  images: z.array(ProductImageSchema).default([]),
});

export type ProductInput = z.infer<typeof ProductInputSchema>;
export type SpecInput = z.infer<typeof SpecSchema>;
export type ProductImageInput = z.infer<typeof ProductImageSchema>;

// Categories / Brands (shared shape, logo vs image handled by caller)
export const CategoryInputSchema = z.object({
  name_uz: z.string().min(1).max(255),
  name_ru: z.string().min(1).max(255),
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/),
  description_uz: z.string().optional().nullable(),
  description_ru: z.string().optional().nullable(),
  image_public_id: z.string().optional().nullable(),
  image_url: z.string().url().optional().nullable(),
  icon: z.string().max(64).optional().nullable(),
  parent_id: z.string().uuid().optional().nullable(),
  show_in_menu: z.boolean().default(true),
  sort: z.number().int().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});
export type CategoryInput = z.infer<typeof CategoryInputSchema>;

export const BannerInputSchema = z.object({
  title_uz: z.string().optional().nullable(),
  title_ru: z.string().optional().nullable(),
  subtitle_uz: z.string().optional().nullable(),
  subtitle_ru: z.string().optional().nullable(),
  image_public_id: z.string().optional().nullable(),
  image_url: z.string().url().optional().nullable(),
  link: z.string().optional().nullable(),
  button_text_uz: z.string().optional().nullable(),
  button_text_ru: z.string().optional().nullable(),
  sort: z.number().int().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});
export type BannerInput = z.infer<typeof BannerInputSchema>;

export const PageInputSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  title_uz: z.string().optional().nullable(),
  title_ru: z.string().optional().nullable(),
  content_uz: z.string().optional().nullable(),
  content_ru: z.string().optional().nullable(),
  seo_title_uz: z.string().optional().nullable(),
  seo_title_ru: z.string().optional().nullable(),
  seo_desc_uz: z.string().optional().nullable(),
  seo_desc_ru: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});
export type PageInput = z.infer<typeof PageInputSchema>;

export const SettingsInputSchema = z.object({
  phone: z.string().optional().nullable(),
  phone_secondary: z.string().optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  address_uz: z.string().optional().nullable(),
  address_ru: z.string().optional().nullable(),
  telegram: z.string().optional().nullable(),
  instagram: z.string().optional().nullable(),
  working_hours_uz: z.string().optional().nullable(),
  working_hours_ru: z.string().optional().nullable(),
  about_short_uz: z.string().optional().nullable(),
  about_short_ru: z.string().optional().nullable(),
});
export type SettingsInput = z.infer<typeof SettingsInputSchema>;

export const InquiryStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "contacted", "quoted", "closed", "spam"]),
});

export const UserCreateSchema = z.object({
  email: z.string().email(),
  name: z.string().optional().nullable(),
  password: z.string().min(6, "Parol kamida 6 belgi"),
  role: z.enum(["admin", "editor"]).default("admin"),
});
export type UserCreateInput = z.infer<typeof UserCreateSchema>;

export const BrandInputSchema = z.object({
  name_uz: z.string().min(1).max(255),
  name_ru: z.string().min(1).max(255),
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/),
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

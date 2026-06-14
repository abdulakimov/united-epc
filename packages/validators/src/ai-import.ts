import { z } from 'zod'

export const ProductImportInputSchema = z.object({
  url: z.string().url('To\'g\'ri URL kiriting'),
})

/** Shape the LLM is asked to return. */
export const ProductImportResultSchema = z.object({
  name_uz: z.string().default(''),
  name_ru: z.string().default(''),
  description_uz: z.string().default(''),
  description_ru: z.string().default(''),
  sku: z.string().optional().default(''),
  price: z.number().nullable().optional().default(null),
  currency: z.string().optional().default('UZS'),
  in_stock: z.boolean().optional().default(true),
  specs: z.array(
    z.object({
      key_uz: z.string().default(''),
      key_ru: z.string().default(''),
      value_uz: z.string().default(''),
      value_ru: z.string().default(''),
    }),
  ).default([]),
  category_suggestion: z.string().optional().default(''),
  brand_suggestion: z.string().optional().default(''),
})

export type ProductImportInput = z.infer<typeof ProductImportInputSchema>
export type ProductImportResult = z.infer<typeof ProductImportResultSchema>

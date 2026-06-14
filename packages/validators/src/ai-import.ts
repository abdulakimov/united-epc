import { z } from 'zod'

export const ProductImportInputSchema = z.object({
  url: z.url('To\'g\'ri URL kiriting'),
})

export const ProductImportResultSchema = z.object({
  name_uz: z.string(),
  name_ru: z.string(),
  description_uz: z.string(),
  description_ru: z.string(),
  sku: z.string().optional().default(''),
  specs: z.array(
    z.object({
      key_uz: z.string(),
      key_ru: z.string(),
      value_uz: z.string(),
      value_ru: z.string(),
    }),
  ).default([]),
  primary_image_url: z.string().optional().default(''),
})

export type ProductImportInput = z.infer<typeof ProductImportInputSchema>
export type ProductImportResult = z.infer<typeof ProductImportResultSchema>

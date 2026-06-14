import 'server-only'
import OpenAI from 'openai'
import { ProductImportResultSchema, type ProductImportResult } from '@repo/validators'

let _client: OpenAI | null = null
function client(): OpenAI {
  if (!_client) _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return _client
}

const SYSTEM_PROMPT = `Siz sanoat/B2B mahsulotlari uchun ma'lumot chiqaruvchi assistantsiz.
Foydalanuvchi mahsulot sahifasining matnini beradi. Siz QAT'IY JSON qaytarasiz:
{
  "name_uz": "mahsulot nomi (o'zbekcha)",
  "name_ru": "mahsulot nomi (ruscha)",
  "description_uz": "2-4 jumla B2B tavsif (o'zbekcha)",
  "description_ru": "2-4 jumla B2B tavsif (ruscha)",
  "sku": "artikul/model kodi yoki bo'sh",
  "price": raqam yoki null (topilmasa null),
  "currency": "UZS|USD|EUR|RUB (topilmasa UZS)",
  "in_stock": true/false,
  "specs": [{"key_uz","key_ru","value_uz","value_ru"}],
  "category_suggestion": "berilgan ro'yxatdan ENG MOS kategoriya nomi yoki yangi nom",
  "brand_suggestion": "berilgan ro'yxatdan ENG MOS brend nomi yoki yangi nom"
}
Faqat JSON. Boshqa hech narsa yozmang. Tarjimalarni to'liq qiling (uz va ru ikkalasi ham).`

export async function extractProductData(
  pageText: string,
  sourceUrl: string,
  categories: string[],
  brands: string[],
): Promise<ProductImportResult> {
  const truncated = pageText.slice(0, 12000)
  const res = await client().chat.completions.create({
    model: 'gpt-4o',
    temperature: 0.1,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content:
          `Manba URL: ${sourceUrl}\n\n` +
          `Mavjud kategoriyalar: ${categories.join(', ') || '(yo\'q)'}\n` +
          `Mavjud brendlar: ${brands.join(', ') || '(yo\'q)'}\n\n` +
          `Sahifa matni:\n${truncated}`,
      },
    ],
  })

  const raw = res.choices[0]?.message?.content ?? '{}'
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    parsed = {}
  }
  // Coerce loosely — the schema fills defaults for missing fields.
  return ProductImportResultSchema.parse({
    ...(parsed as object),
  })
}

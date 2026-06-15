import 'server-only'
import OpenAI from 'openai'
import { ProductImportResultSchema, type ProductImportResult } from '@repo/validators'
import { CATEGORY_ICON_NAMES, keywordIcon, isIconName } from '@/components/catalog/category-icon-names'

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

/**
 * Pick the best Lucide icon NAME for a category name. Always returns a name in
 * the allowed set; falls back to a keyword heuristic if the AI is unavailable
 * or replies off-list.
 */
export async function suggestCategoryIcon(name: string): Promise<string> {
  const fallback = keywordIcon(name)
  try {
    const res = await client().chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0,
      messages: [
        {
          role: 'system',
          content:
            'You pick ONE icon for an industrial product category. Reply with EXACTLY one name from this list and nothing else:\n' +
            CATEGORY_ICON_NAMES.join(', '),
        },
        { role: 'user', content: `Category name: "${name}"` },
      ],
    })
    const content = res.choices[0]?.message?.content ?? ''
    // Take the first allowed icon name that appears in the reply (robust to
    // stray punctuation/words), else fall back to the keyword heuristic.
    const cleaned = content.trim().replace(/[^A-Za-z0-9]/g, '')
    const picked = isIconName(cleaned)
      ? cleaned
      : CATEGORY_ICON_NAMES.find((n) => new RegExp(`\\b${n}\\b`).test(content))
    console.log('[suggestCategoryIcon]', JSON.stringify({ name, content, picked: picked ?? null }))
    return picked ?? fallback
  } catch (e) {
    console.error('[suggestCategoryIcon] error:', e instanceof Error ? e.message : e)
    return fallback
  }
}

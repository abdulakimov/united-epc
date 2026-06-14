import OpenAI from 'openai'
import { ProductImportResultSchema, type ProductImportResult } from '@repo/validators'

let _client: OpenAI | null = null

function getClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return _client
}

const SYSTEM_PROMPT = `Siz sanoat mahsulotlari uchun ma'lumot chiqaruvchi assistantsiz.
Foydalanuvchi sizga mahsulot sahifasining matnini beradi.
Siz JSON formatida quyidagi ma'lumotlarni chiqarasiz:
- name_uz, name_ru: mahsulot nomi (o'zbek va rus tillarida)
- description_uz, description_ru: qisqa tavsif (2-4 jumla, B2B uslubida)
- sku: mahsulot kodi/artikuli (topilmasa bo'sh qoldiring)
- specs: texnik xususiyatlar massivi [{key_uz, key_ru, value_uz, value_ru}]
- primary_image_url: asosiy rasm URL (agar topilsa)

Faqat JSON qaytaring, boshqa hech narsa yozmang.`

export async function extractProductData(
  pageText: string,
  sourceUrl: string,
): Promise<ProductImportResult> {
  const client = getClient()

  // Matnni 8000 belgiga qisqartirish
  const truncated = pageText.slice(0, 8000)

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.1,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Manba URL: ${sourceUrl}\n\nSahifa matni:\n${truncated}`,
      },
    ],
  })

  const raw = response.choices[0]?.message?.content ?? '{}'

  try {
    const parsed = JSON.parse(raw)
    return ProductImportResultSchema.parse(parsed)
  } catch {
    // Partial parse attempt
    const parsed = JSON.parse(raw)
    return ProductImportResultSchema.parse({
      name_uz: parsed.name_uz ?? '',
      name_ru: parsed.name_ru ?? '',
      description_uz: parsed.description_uz ?? '',
      description_ru: parsed.description_ru ?? '',
      sku: parsed.sku ?? '',
      specs: Array.isArray(parsed.specs) ? parsed.specs : [],
      primary_image_url: parsed.primary_image_url ?? '',
    })
  }
}

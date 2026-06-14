import { defineEndpoint } from '@directus/extensions-sdk'
import type { Request, Response, NextFunction } from 'express'

// ─── Types ───────────────────────────────────────────────────────────────────

interface Category {
  id: string
  name_uz: string
  name_ru: string
}

interface Brand {
  id: string
  name_uz: string
  name_ru: string
}

interface ExtractedFields {
  name_uz: string
  name_ru: string
  description_uz: string
  description_ru: string
  sku: string
  specs: { key_uz: string; key_ru: string; value_uz: string; value_ru: string }[]
  category_id: string | null
  category_name: string | null
  brand_id: string | null
  brand_name: string | null
}

// ─── Endpoint ────────────────────────────────────────────────────────────────

export default defineEndpoint({
  id: 'ai-import-api',
  handler: (router, { services, getSchema, database, env, logger }) => {
    const { ItemsService } = services

    // Auth middleware
    function requireAuth(req: Request, res: Response, next: NextFunction) {
      if (!(req as any).accountability?.user) {
        return res.status(401).json({ error: 'Directus ga kirish talab qilinadi' })
      }
      next()
    }

    router.post('/', requireAuth, async (req: Request, res: Response) => {
      const { url } = req.body as { url?: string }

      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: 'URL kiritilmagan' })
      }

      const openaiKey = env['OPENAI_API_KEY'] as string | undefined
      if (!openaiKey) {
        return res.status(500).json({ error: 'OPENAI_API_KEY sozlanmagan' })
      }

      try {
        // ── 1. Jina.ai orqali sahifa matnini olish ───────────────────────────
        const jinaRes = await fetch(`https://r.jina.ai/${url}`, {
          headers: { Accept: 'text/plain', 'X-Return-Format': 'text' },
          signal: AbortSignal.timeout(15_000),
        })

        if (!jinaRes.ok) {
          return res.status(502).json({ error: `Sahifani o'qib bo'lmadi: ${jinaRes.status}` })
        }
        const pageText = await jinaRes.text()

        // ── 2. DB dan kategoriyalar va brandlarni olish (permissions bypass) ─
        const [categories, brands] = await Promise.all([
          (database as any)('categories').select('id', 'name_uz', 'name_ru').orderBy('name_uz') as Promise<Category[]>,
          (database as any)('brands').select('id', 'name_uz', 'name_ru').orderBy('name_uz') as Promise<Brand[]>,
        ])

        // ── 3. OpenAI bilan ma'lumot chiqarish ───────────────────────────────
        const result = await extractWithAI(pageText, url, categories, brands, openaiKey)

        logger.info(`[ai-import] Extracted: ${result.name_uz} | cat: ${result.category_name} | brand: ${result.brand_name}`)

        return res.json(result)
      } catch (err) {
        logger.error('[ai-import] Xatolik:', err)
        return res.status(500).json({ error: `Ma'lumot chiqarishda xatolik: ${String(err)}` })
      }
    })
  },
})

// ─── AI Extraction ───────────────────────────────────────────────────────────

async function extractWithAI(
  pageText: string,
  url: string,
  categories: Category[],
  brands: Brand[],
  apiKey: string,
): Promise<ExtractedFields> {
  const categoriesStr = categories.map((c) => `${c.id} | ${c.name_uz} | ${c.name_ru}`).join('\n')
  const brandsStr = brands.map((b) => `${b.id} | ${b.name_uz} | ${b.name_ru}`).join('\n')

  const systemPrompt = `Siz sanoat mahsulotlari uchun ma'lumot chiqaruvchi assistantsiz.
Sahifa matnidan quyidagi JSON maydonlarini chiqaring:

{
  "name_uz": "mahsulot nomi o'zbekcha (tarjima, sifatli)",
  "name_ru": "mahsulot nomi ruscha (original yoki tarjima)",
  "description_uz": "qisqa tavsif 2-3 jumla, B2B uslub, o'zbekcha",
  "description_ru": "qisqa tavsif 2-3 jumla, B2B uslub, ruscha",
  "sku": "mahsulot kodi/artikul (topilmasa bo'sh string)",
  "specs": [{"key_uz": "...", "key_ru": "...", "value_uz": "...", "value_ru": "..."}],
  "category_id": "quyidagi ro'yxatdan ENG MOS kategoriya ID si (yoki null)",
  "category_name": "tanlangan kategoriya nomi (yoki null)",
  "brand_id": "quyidagi ro'yxatdan ENG MOS brand ID si (yoki null)",
  "brand_name": "tanlangan brand nomi (yoki null)"
}

KATEGORIYALAR RO'YXATI (id | name_uz | name_ru):
${categoriesStr}

BRANDLAR RO'YXATI (id | name):
${brandsStr}

Qoidalar:
- Kategoriya va brand ID sini faqat berilgan ro'yxatdan tanlang
- Agar mos kelmasa null qo'ying
- specs bo'sh bo'lsa [] qo'ying
- Faqat JSON qaytaring, boshqa hech narsa yozmang`

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Manba URL: ${url}\n\nSahifa matni:\n${pageText.slice(0, 8000)}`,
        },
      ],
    }),
    signal: AbortSignal.timeout(30_000),
  })

  if (!response.ok) {
    throw new Error(`OpenAI xatoligi: ${response.status} ${await response.text()}`)
  }

  const data = (await response.json()) as {
    choices: { message: { content: string } }[]
  }

  const raw = data.choices[0]?.message?.content ?? '{}'
  const parsed = JSON.parse(raw) as Record<string, unknown>

  return {
    name_uz: String(parsed.name_uz ?? ''),
    name_ru: String(parsed.name_ru ?? ''),
    description_uz: String(parsed.description_uz ?? ''),
    description_ru: String(parsed.description_ru ?? ''),
    sku: String(parsed.sku ?? ''),
    specs: Array.isArray(parsed.specs) ? parsed.specs as ExtractedFields['specs'] : [],
    category_id: typeof parsed.category_id === 'string' ? parsed.category_id : null,
    category_name: typeof parsed.category_name === 'string' ? parsed.category_name : null,
    brand_id: typeof parsed.brand_id === 'string' ? parsed.brand_id : null,
    brand_name: typeof parsed.brand_name === 'string' ? parsed.brand_name : null,
  }
}

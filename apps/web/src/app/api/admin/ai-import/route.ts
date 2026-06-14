import { NextRequest, NextResponse } from 'next/server'
import { db } from '@repo/db'
import { ProductImportInputSchema } from '@repo/validators'
import { getSession } from '@/lib/auth'
import { extractProductData } from '@/lib/openai'
import { uploadImage } from '@/lib/cloudinary'

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'

function collectImageUrls(html: string, baseUrl: string): string[] {
  const urls = new Set<string>()
  const og = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
    ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)
  if (og?.[1]) urls.add(og[1])
  for (const m of html.matchAll(/<img[^>]+src=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/gi)) {
    const src = m[1]
    if (!src) continue
    const low = src.toLowerCase()
    if (low.includes('logo') || low.includes('icon') || low.includes('sprite') || low.includes('thumb')) continue
    try {
      urls.add(src.startsWith('http') ? src : new URL(src, baseUrl).href)
    } catch { /* ignore */ }
  }
  return [...urls].slice(0, 8)
}

export async function POST(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = ProductImportInputSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'To\'g\'ri URL kiriting' }, { status: 400 })
  const url = parsed.data.url

  try {
    const [jinaRes, htmlRes, categories, brands] = await Promise.all([
      fetch(`https://r.jina.ai/${url}`, {
        headers: { Accept: 'text/plain', 'X-Return-Format': 'text' },
        signal: AbortSignal.timeout(20_000),
      }),
      fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html' }, signal: AbortSignal.timeout(12_000) }).catch(() => null),
      db.categories.findMany({ select: { name_uz: true } }),
      db.brands.findMany({ select: { name_uz: true } }),
    ])

    if (!jinaRes.ok) return NextResponse.json({ error: `Sahifani o'qib bo'lmadi: ${jinaRes.status}` }, { status: 502 })
    const pageText = await jinaRes.text()

    let candidates: string[] = []
    if (htmlRes?.ok) candidates = collectImageUrls(await htmlRes.text(), url)

    const fields = await extractProductData(
      pageText,
      url,
      categories.map((c) => c.name_uz),
      brands.map((b) => b.name_uz),
    )

    // Upload up to 5 images to Cloudinary (skip failures / tiny images).
    const images: { cloudinary_public_id: string; url: string; width: number; height: number }[] = []
    for (const candidate of candidates) {
      if (images.length >= 5) break
      try {
        const up = await uploadImage(candidate, 'unitedepc/products')
        if (up.width < 200 || up.height < 200) continue
        images.push({ cloudinary_public_id: up.public_id, url: up.url, width: up.width, height: up.height })
      } catch { /* skip bad image */ }
    }

    // Resolve category/brand suggestions to existing ids when names match.
    const catMatch = categories.find((c) => c.name_uz.toLowerCase() === fields.category_suggestion.toLowerCase())
    const brandMatch = brands.find((b) => b.name_uz.toLowerCase() === fields.brand_suggestion.toLowerCase())

    return NextResponse.json({
      fields,
      images,
      category_match_name: catMatch?.name_uz ?? null,
      brand_match_name: brandMatch?.name_uz ?? null,
    })
  } catch (err) {
    console.error('[ai-import] error:', err)
    return NextResponse.json({ error: 'Ma\'lumot chiqarishda xatolik' }, { status: 500 })
  }
}

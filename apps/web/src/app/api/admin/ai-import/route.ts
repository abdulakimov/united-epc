import { NextRequest, NextResponse } from 'next/server'
import { db } from '@repo/db'
import { ProductImportInputSchema } from '@repo/validators'
import { getSession } from '@/lib/auth'
import { extractProductData } from '@/lib/openai'
import { uploadImage } from '@/lib/cloudinary'

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'

const SKIP_PATTERNS = ['logo', 'icon', 'sprite', 'favicon', 'avatar', 'flag', 'banner-small']

function collectImageUrls(html: string, baseUrl: string): string[] {
  const urls = new Set<string>()

  // 1. og:image meta tag
  const og = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
    ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)
  if (og?.[1]) urls.add(og[1])

  // 2. JSON-LD structured data (Product schema images)
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1] ?? '{}') as Record<string, unknown>
      const imgs = (data.image ?? (Array.isArray(data['@graph']) ? (data['@graph'] as Record<string,unknown>[])[0]?.image : [])) as string[] | string | undefined
      for (const img of Array.isArray(imgs) ? imgs : imgs ? [imgs] : []) {
        if (typeof img === 'string' && img.startsWith('http')) urls.add(img)
      }
    } catch { /* ignore */ }
  }

  // 3. Any image URL found anywhere in the HTML (catches __NEXT_DATA__, JS blobs, etc.)
  for (const m of html.matchAll(/https?:\/\/[^\s"'<>\\]+\.(?:jpg|jpeg|png|webp)(?:[^"'\s<>\\]*)/gi)) {
    const u = m[0]
    const low = u.toLowerCase()
    if (SKIP_PATTERNS.some(p => low.includes(p))) continue
    urls.add(u)
  }

  // 4. img src + data-src (lazy load)
  for (const m of html.matchAll(/<img[^>]+(?:src|data-src|data-original|data-lazy)=["']([^"']+)["']/gi)) {
    const src = m[1]
    if (!src) continue
    const low = src.toLowerCase()
    if (SKIP_PATTERNS.some(p => low.includes(p))) continue
    try { urls.add(src.startsWith('http') ? src : new URL(src, baseUrl).href) } catch { /* ignore */ }
  }

  // 5. srcset (Next.js Image, responsive images)
  for (const m of html.matchAll(/srcset=["']([^"']+)["']/gi)) {
    for (const part of (m[1] ?? '').split(',')) {
      const src = part.trim().split(/\s+/)[0]
      if (!src) continue
      const low = src.toLowerCase()
      if (SKIP_PATTERNS.some(p => low.includes(p))) continue
      try { urls.add(src.startsWith('http') ? src : new URL(src, baseUrl).href) } catch { /* ignore */ }
    }
  }

  return [...urls].slice(0, 12)
}

/** Jina.ai returns markdown — extract embedded image URLs like ![alt](url) */
function extractJinaImages(markdown: string): string[] {
  const urls: string[] = []
  for (const m of markdown.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)]+)\)/g)) {
    const u = m[1]?.trim()
    if (u && !SKIP_PATTERNS.some(p => u.toLowerCase().includes(p))) urls.push(u)
  }
  // Also bare image URLs mentioned in text
  for (const m of markdown.matchAll(/https?:\/\/[^\s)]+\.(?:jpg|jpeg|png|webp)(?:\?[^\s)]*)?/gi)) {
    const u = m[0]
    if (!SKIP_PATTERNS.some(p => u.toLowerCase().includes(p))) urls.push(u)
  }
  return [...new Set(urls)].slice(0, 10)
}

export async function POST(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = ProductImportInputSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'To\'g\'ri URL kiriting' }, { status: 400 })
  const url = parsed.data.url

  try {
    const [jinaRes, htmlRes, categories, brands] = await Promise.all([
      fetch(`https://r.jina.ai/${url}`, {
        headers: {
          Accept: 'text/plain',
          'X-Return-Format': 'markdown',
          'X-With-Images-Summary': 'true',
        },
        signal: AbortSignal.timeout(25_000),
      }),
      fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html' }, signal: AbortSignal.timeout(12_000) }).catch(() => null),
      db.categories.findMany({ select: { name_uz: true } }),
      db.brands.findMany({ select: { name_uz: true } }),
    ])

    if (!jinaRes.ok) return NextResponse.json({ error: `Sahifani o'qib bo'lmadi: ${jinaRes.status}` }, { status: 502 })
    const pageText = await jinaRes.text()

    // Images from Jina markdown (most reliable — works even when HTML fetch is blocked)
    const jinaImages = extractJinaImages(pageText)

    // Images from raw HTML (fallback — may be blocked by anti-bot)
    let htmlImages: string[] = []
    if (htmlRes?.ok) htmlImages = collectImageUrls(await htmlRes.text(), url)

    // Merge: Jina first (higher quality), then HTML, deduplicated
    const candidates = [...new Set([...jinaImages, ...htmlImages])]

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

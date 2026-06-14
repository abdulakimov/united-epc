import { NextRequest, NextResponse } from 'next/server'
import { ProductImportInputSchema } from '@repo/validators'
import { extractProductData } from '@/lib/openai'
import { addWatermark } from '@/lib/watermark'
import { uploadToMinio } from '@/lib/minio'

function checkAuth(req: NextRequest): boolean {
  const secret = process.env.ADMIN_SECRET
  if (!secret) return true
  const key = req.nextUrl.searchParams.get('key')
    ?? req.headers.get('x-admin-key')
    ?? req.cookies.get('ue_admin')?.value
  return key === secret
}

// Rate limiting: IP boshiga 5 req / 10 daqiqa
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT = 5
const RATE_WINDOW = 10 * 60 * 1000 // 10 daqiqa

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)

  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW })
    return true
  }

  if (entry.count >= RATE_LIMIT) return false
  entry.count++
  return true
}

export async function POST(req: NextRequest) {
  // Auth tekshirish
  if (!checkAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // IP aniqlash
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    req.headers.get('x-real-ip') ??
    'unknown'

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: '10 daqiqada 5 tadan ko\'p so\'rov yuborib bo\'lmaydi' },
      { status: 429 },
    )
  }

  // Input validation
  let url: string
  try {
    const body = await req.json()
    const parsed = ProductImportInputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'To\'g\'ri URL kiriting', issues: parsed.error.issues },
        { status: 400 },
      )
    }
    url = parsed.data.url
  } catch {
    return NextResponse.json({ error: 'JSON parse xatoligi' }, { status: 400 })
  }

  try {
    // 1. HTML va Jina.ai Reader — parallel yuborish
    const [jinaRes, htmlRes] = await Promise.all([
      fetch(`https://r.jina.ai/${url}`, {
        headers: { Accept: 'text/plain', 'X-Return-Format': 'text' },
        signal: AbortSignal.timeout(15_000),
      }),
      fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(10_000),
      }).catch(() => null),
    ])

    if (!jinaRes.ok) {
      return NextResponse.json(
        { error: `Sahifani o\'qib bo\'lmadi: ${jinaRes.status}` },
        { status: 502 },
      )
    }
    const pageText = await jinaRes.text()

    // HTML dan rasm URL larini olish
    let htmlImageUrls: string[] = []
    if (htmlRes?.ok) {
      const html = await htmlRes.text()
      // og:image meta tegdan olish (eng ishonchli)
      const ogMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
        ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)

      if (ogMatch?.[1]) {
        htmlImageUrls.push(ogMatch[1])
      }

      // img src lardan katta rasmlarni qidirish
      const imgMatches = [...html.matchAll(/<img[^>]+src=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/gi)]
      for (const m of imgMatches) {
        const src = m[1]
        if (!src) continue
        // Kichik ikonlar va logolarni o'tkazib yuborish
        if (src.includes('logo') || src.includes('icon') || src.includes('thumb')) continue
        const absUrl = src.startsWith('http') ? src : new URL(src, url).href
        htmlImageUrls.push(absUrl)
      }
    }

    // 2. OpenAI orqali ma'lumot chiqarish
    const fields = await extractProductData(pageText, url)

    // 3. Rasm topish: HTML dan → AI dan → fallback
    const imageCandidates = [
      ...htmlImageUrls,
      ...(fields.primary_image_url ? [fields.primary_image_url] : []),
    ]

    let imageFileId: string | null = null
    let imageUrl: string | null = null

    for (const candidate of imageCandidates) {
      try {
        const imgRes = await fetch(candidate, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36',
            Referer: url,
          },
          signal: AbortSignal.timeout(10_000),
        })

        if (!imgRes.ok) continue
        const contentType = imgRes.headers.get('content-type') ?? ''
        if (!contentType.startsWith('image/')) continue

        const ext = contentType.includes('png') ? 'png' : 'jpg'
        const imgBuffer = Buffer.from(await imgRes.arrayBuffer())
        if (imgBuffer.length < 5_000) continue // Juda kichik — o'tkazib yuborish

        // Watermark qo'shish
        const watermarked = await addWatermark(imgBuffer)

        // Directus orqali yuklash → real Directus file ID
        imageFileId = await uploadToMinio(watermarked, 'image/jpeg', ext)
        // URL: https://admin.unitedepc.uz/assets/{id}
        const mediaBase = process.env.NEXT_PUBLIC_MEDIA_URL ?? 'http://localhost:8055/assets'
        imageUrl = `${mediaBase}/${imageFileId}`
        break // Birinchi muvaffaqiyatli rasm yetarli
      } catch (imgErr) {
        console.error('[ai-import] Rasm yuklashda xatolik:', candidate, imgErr)
        continue
      }
    }

    return NextResponse.json({
      fields,
      imageFileId,
      imageUrl,
    })
  } catch (err) {
    console.error('[ai-import] Xatolik:', err)
    return NextResponse.json(
      { error: 'Ma\'lumot chiqarishda xatolik yuz berdi', detail: String(err) },
      { status: 500 },
    )
  }
}

import { revalidateTag } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

const ALL_TAGS = ['banners', 'categories', 'brands', 'settings', 'pages', 'products'] as const

function revalidateTags(tags: readonly string[]) {
  for (const tag of tags) {
    // Next 16: revalidateTag requires a cache-life profile arg.
    revalidateTag(tag, 'max')
  }
}

// Cache tozalash (to'g'ridan-to'g'ri SQL yoki admin yozuvlaridan keyin)
// POST /api/revalidate?secret=xxx&tag=banners
export async function POST(req: NextRequest) {
  try {
    let bodySecret: string | undefined
    try {
      const body = await req.json()
      bodySecret = body?.secret
    } catch {
      // body yo'q yoki JSON emas
    }

    const secret = req.nextUrl.searchParams.get('secret') ?? bodySecret

    if (secret !== process.env.REVALIDATE_SECRET) {
      return NextResponse.json({ error: 'Invalid secret' }, { status: 401 })
    }

    const tag = req.nextUrl.searchParams.get('tag')

    if (tag && (ALL_TAGS as readonly string[]).includes(tag)) {
      revalidateTags([tag])
      return NextResponse.json({ revalidated: true, tag })
    }

    revalidateTags(ALL_TAGS)
    return NextResponse.json({ revalidated: true, tags: ALL_TAGS })
  } catch (err) {
    return NextResponse.json(
      { error: 'Revalidation failed', detail: String(err) },
      { status: 500 },
    )
  }
}

// GET - brauzerdan test qilish uchun
export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret')

  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'Invalid secret' }, { status: 401 })
  }

  const tag = req.nextUrl.searchParams.get('tag')

  if (tag && (ALL_TAGS as readonly string[]).includes(tag)) {
    revalidateTags([tag])
    return NextResponse.json({ revalidated: true, tag })
  }

  revalidateTags(ALL_TAGS)
  return NextResponse.json({ revalidated: true, tags: ALL_TAGS })
}

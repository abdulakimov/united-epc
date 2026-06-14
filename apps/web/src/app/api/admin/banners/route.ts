import { NextRequest, NextResponse } from 'next/server'
import { db } from '@repo/db'
import { BannerInputSchema } from '@repo/validators'
import { getSession } from '@/lib/auth'
import { revalidate } from '@/lib/revalidate'
import { prismaError } from '@/lib/api-error'

function data(i: ReturnType<typeof BannerInputSchema.parse>) {
  return {
    title_uz: i.title_uz ?? null, title_ru: i.title_ru ?? null,
    subtitle_uz: i.subtitle_uz ?? null, subtitle_ru: i.subtitle_ru ?? null,
    image_public_id: i.image_public_id ?? null, image_url: i.image_url ?? null,
    link: i.link ?? null, button_text_uz: i.button_text_uz ?? null, button_text_ru: i.button_text_ru ?? null,
    sort: i.sort ?? null, status: i.status,
  }
}

export async function POST(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const p = BannerInputSchema.safeParse(await req.json().catch(() => null))
  if (!p.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: p.error.issues }, { status: 400 })
  const b = await db.banners.create({ data: data(p.data), select: { id: true } })
  revalidate('banners')
  return NextResponse.json({ ok: true, id: b.id })
}
// (banner create has no unique constraints; no prismaError wrap needed)

export async function PATCH(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = (await req.json().catch(() => null)) as { id?: string } | null
  if (!body?.id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  const p = BannerInputSchema.safeParse(body)
  if (!p.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: p.error.issues }, { status: 400 })
  try {
    await db.banners.update({ where: { id: body.id }, data: data(p.data) })
    revalidate('banners')
    return NextResponse.json({ ok: true, id: body.id })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

export async function DELETE(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  try {
    await db.banners.delete({ where: { id } })
    revalidate('banners')
    return NextResponse.json({ ok: true })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@repo/db'
import { PageInputSchema } from '@repo/validators'
import { getSession } from '@/lib/auth'
import { revalidate } from '@/lib/revalidate'
import { prismaError } from '@/lib/api-error'

function data(i: ReturnType<typeof PageInputSchema.parse>) {
  return {
    slug: i.slug,
    title_uz: i.title_uz ?? null, title_ru: i.title_ru ?? null,
    content_uz: i.content_uz ?? null, content_ru: i.content_ru ?? null,
    seo_title_uz: i.seo_title_uz ?? null, seo_title_ru: i.seo_title_ru ?? null,
    seo_desc_uz: i.seo_desc_uz ?? null, seo_desc_ru: i.seo_desc_ru ?? null,
    status: i.status,
  }
}

export async function POST(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const p = PageInputSchema.safeParse(await req.json().catch(() => null))
  if (!p.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: p.error.issues }, { status: 400 })
  if (await db.pages.findUnique({ where: { slug: p.data.slug } }))
    return NextResponse.json({ error: 'Bu slug band', code: 'SLUG_CONFLICT' }, { status: 409 })
  try {
    const page = await db.pages.create({ data: data(p.data), select: { id: true } })
    revalidate('pages')
    return NextResponse.json({ ok: true, id: page.id })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

export async function PATCH(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = (await req.json().catch(() => null)) as { id?: string } | null
  if (!body?.id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  const p = PageInputSchema.safeParse(body)
  if (!p.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: p.error.issues }, { status: 400 })
  const conflict = await db.pages.findFirst({ where: { slug: p.data.slug, NOT: { id: body.id } }, select: { id: true } })
  if (conflict) return NextResponse.json({ error: 'Bu slug band', code: 'SLUG_CONFLICT' }, { status: 409 })
  try {
    await db.pages.update({ where: { id: body.id }, data: data(p.data) })
    revalidate('pages')
    return NextResponse.json({ ok: true, id: body.id })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

export async function DELETE(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  try {
    await db.pages.delete({ where: { id } })
    revalidate('pages')
    return NextResponse.json({ ok: true })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

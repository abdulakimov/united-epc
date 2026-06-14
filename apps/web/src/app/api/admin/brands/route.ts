import { NextRequest, NextResponse } from 'next/server'
import { db } from '@repo/db'
import { BrandInputSchema } from '@repo/validators'
import { getSession } from '@/lib/auth'
import { revalidate } from '@/lib/revalidate'
import { prismaError } from '@/lib/api-error'

function data(input: ReturnType<typeof BrandInputSchema.parse>) {
  return {
    name_uz: input.name_uz,
    name_ru: input.name_ru,
    slug: input.slug,
    description_uz: input.description_uz ?? null,
    description_ru: input.description_ru ?? null,
    logo_public_id: input.logo_public_id ?? null,
    logo_url: input.logo_url ?? null,
    website: input.website ? input.website : null,
    show_in_menu: input.show_in_menu,
    sort: input.sort ?? null,
    status: input.status,
  }
}

export async function POST(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const parsed = BrandInputSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: parsed.error.issues }, { status: 400 })
  if (await db.brands.findUnique({ where: { slug: parsed.data.slug } }))
    return NextResponse.json({ error: 'Bu slug band', code: 'SLUG_CONFLICT' }, { status: 409 })
  try {
    const b = await db.brands.create({ data: { ...data(parsed.data), date_created: new Date(), date_updated: new Date() }, select: { id: true } })
    revalidate('brands')
    return NextResponse.json({ ok: true, id: b.id })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

export async function PATCH(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = (await req.json().catch(() => null)) as { id?: string } | null
  const id = body?.id
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  const parsed = BrandInputSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: parsed.error.issues }, { status: 400 })
  const conflict = await db.brands.findFirst({ where: { slug: parsed.data.slug, NOT: { id } }, select: { id: true } })
  if (conflict) return NextResponse.json({ error: 'Bu slug band', code: 'SLUG_CONFLICT' }, { status: 409 })
  try {
    await db.brands.update({ where: { id }, data: { ...data(parsed.data), date_updated: new Date() } })
    revalidate('brands')
    return NextResponse.json({ ok: true, id })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

export async function DELETE(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  const used = await db.products.count({ where: { brand_id: id } })
  if (used > 0) return NextResponse.json({ error: `${used} ta mahsulot shu brendda — avval ularni ko'chiring` }, { status: 409 })
  try {
    await db.brands.delete({ where: { id } })
    revalidate('brands')
    return NextResponse.json({ ok: true })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

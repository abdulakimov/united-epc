import { NextRequest, NextResponse } from 'next/server'
import { db } from '@repo/db'
import { CategoryInputSchema } from '@repo/validators'
import { getSession } from '@/lib/auth'
import { revalidate } from '@/lib/revalidate'
import { prismaError } from '@/lib/api-error'
import { suggestCategoryIcon } from '@/lib/openai'

function data(input: ReturnType<typeof CategoryInputSchema.parse>) {
  return {
    name_uz: input.name_uz,
    name_ru: input.name_ru,
    slug: input.slug,
    description_uz: input.description_uz ?? null,
    description_ru: input.description_ru ?? null,
    image_public_id: input.image_public_id ?? null,
    image_url: input.image_url ?? null,
    icon: input.icon ?? null,
    parent_id: input.parent_id ?? null,
    show_in_menu: input.show_in_menu,
    sort: input.sort ?? null,
    status: input.status,
  }
}

export async function POST(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const parsed = CategoryInputSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: parsed.error.issues }, { status: 400 })
  if (await db.categories.findUnique({ where: { slug: parsed.data.slug } }))
    return NextResponse.json({ error: 'Bu slug band', code: 'SLUG_CONFLICT' }, { status: 409 })
  try {
    const icon = parsed.data.icon || (await suggestCategoryIcon(parsed.data.name_uz))
    const c = await db.categories.create({ data: { ...data(parsed.data), icon, date_created: new Date(), date_updated: new Date() }, select: { id: true } })
    revalidate('categories')
    return NextResponse.json({ ok: true, id: c.id })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

export async function PATCH(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = (await req.json().catch(() => null)) as { id?: string } | null
  const id = body?.id
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  const parsed = CategoryInputSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: parsed.error.issues }, { status: 400 })
  if (parsed.data.parent_id === id) return NextResponse.json({ error: 'Kategoriya o\'ziga parent bo\'la olmaydi' }, { status: 400 })
  const conflict = await db.categories.findFirst({ where: { slug: parsed.data.slug, NOT: { id } }, select: { id: true } })
  if (conflict) return NextResponse.json({ error: 'Bu slug band', code: 'SLUG_CONFLICT' }, { status: 409 })
  try {
    const icon = parsed.data.icon || (await suggestCategoryIcon(parsed.data.name_uz))
    await db.categories.update({ where: { id }, data: { ...data(parsed.data), icon, date_updated: new Date() } })
    revalidate('categories')
    return NextResponse.json({ ok: true, id })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

export async function DELETE(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  const used = await db.products.count({ where: { category_id: id } })
  if (used > 0) return NextResponse.json({ error: `${used} ta mahsulot shu kategoriyada — avval ularni ko'chiring` }, { status: 409 })
  const children = await db.categories.count({ where: { parent_id: id } })
  if (children > 0) return NextResponse.json({ error: `${children} ta ichki kategoriya bor — avval ularni ko'chiring` }, { status: 409 })
  try {
    await db.categories.delete({ where: { id } })
    revalidate('categories')
    return NextResponse.json({ ok: true })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

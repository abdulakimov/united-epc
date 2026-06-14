import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@repo/db'
import { db } from '@repo/db'
import { ProductInputSchema } from '@repo/validators'
import { getSession } from '@/lib/auth'
import { revalidate } from '@/lib/revalidate'
import { prismaError } from '@/lib/api-error'

function imageRows(images: ReturnType<typeof ProductInputSchema.parse>['images']) {
  return images.map((img, i) => ({
    cloudinary_public_id: img.cloudinary_public_id,
    url: img.url,
    width: img.width ?? null,
    height: img.height ?? null,
    alt_uz: img.alt_uz ?? null,
    alt_ru: img.alt_ru ?? null,
    is_primary: img.is_primary || i === 0,
    sort: img.sort ?? i,
  }))
}

function productData(input: ReturnType<typeof ProductInputSchema.parse>) {
  return {
    name_uz: input.name_uz,
    name_ru: input.name_ru,
    slug: input.slug,
    description_uz: input.description_uz ?? null,
    description_ru: input.description_ru ?? null,
    category_id: input.category_id ?? null,
    brand_id: input.brand_id ?? null,
    sku: input.sku ?? null,
    price_on_request: input.price_on_request,
    price: input.price != null ? new Prisma.Decimal(input.price) : null,
    currency: input.currency,
    specs: input.specs as unknown as Prisma.InputJsonValue,
    in_stock: input.in_stock,
    is_featured: input.is_featured,
    status: input.status,
    seo_title_uz: input.seo_title_uz ?? null,
    seo_title_ru: input.seo_title_ru ?? null,
    seo_description_uz: input.seo_description_uz ?? null,
    seo_description_ru: input.seo_description_ru ?? null,
  }
}

// POST — create
export async function POST(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = ProductInputSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validatsiya xatosi', issues: parsed.error.issues }, { status: 400 })
  }

  const exists = await db.products.findUnique({ where: { slug: parsed.data.slug } })
  if (exists) return NextResponse.json({ error: 'Bu slug band', code: 'SLUG_CONFLICT' }, { status: 409 })

  try {
    const created = await db.products.create({
      data: {
        ...productData(parsed.data),
        date_created: new Date(),
        date_updated: new Date(),
        products_images: { create: imageRows(parsed.data.images) },
      },
      select: { id: true, slug: true },
    })
    revalidate('products')
    return NextResponse.json({ ok: true, id: created.id, slug: created.slug })
  } catch (e) {
    const r = prismaError(e)
    if (r) return r
    throw e
  }
}

// PATCH — update (body must include id)
export async function PATCH(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = (await req.json().catch(() => null)) as { id?: string } | null
  const id = body?.id
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })

  const parsed = ProductInputSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validatsiya xatosi', issues: parsed.error.issues }, { status: 400 })
  }

  const conflict = await db.products.findFirst({
    where: { slug: parsed.data.slug, NOT: { id } },
    select: { id: true },
  })
  if (conflict) return NextResponse.json({ error: 'Bu slug band', code: 'SLUG_CONFLICT' }, { status: 409 })

  try {
    await db.products.update({
      where: { id },
      data: {
        ...productData(parsed.data),
        date_updated: new Date(),
        products_images: { deleteMany: {}, create: imageRows(parsed.data.images) },
      },
    })
    revalidate('products')
    return NextResponse.json({ ok: true, id, slug: parsed.data.slug })
  } catch (e) {
    const r = prismaError(e)
    if (r) return r
    throw e
  }
}

// DELETE — ?id=
export async function DELETE(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })

  const refs = await db.inquiries.count({ where: { product_id: id } })
  if (refs > 0) return NextResponse.json({ error: `${refs} ta so'rov shu mahsulotga bog'langan` }, { status: 409 })

  try {
    await db.products.delete({ where: { id } })
    revalidate('products')
    return NextResponse.json({ ok: true })
  } catch (e) {
    const r = prismaError(e)
    if (r) return r
    throw e
  }
}

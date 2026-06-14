'use server'

import { Prisma, db } from '@repo/db'
import { ProductInputSchema, type ProductInput } from '@repo/validators'
import { revalidate } from '@/lib/revalidate'
import { requireSession, requireRole, ok, fail, toActionError, type ActionResult } from './_helpers'
import { logAudit } from '@/lib/audit'

function imageRows(images: ProductInput['images']) {
  // Determine which image is primary: use explicit is_primary flag if set,
  // else default to first image. Using ?? (not ||) so explicit false is respected.
  const hasPrimary = images.some((img) => img.is_primary === true)
  return images.map((img, i) => ({
    cloudinary_public_id: img.cloudinary_public_id,
    url: img.url,
    width: img.width ?? null,
    height: img.height ?? null,
    alt_uz: img.alt_uz ?? null,
    alt_ru: img.alt_ru ?? null,
    is_primary: hasPrimary ? img.is_primary === true : i === 0,
    sort: img.sort ?? i,
  }))
}

function productData(input: ProductInput) {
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
    stock_quantity: input.stock_quantity ?? null,
    is_featured: input.is_featured,
    status: input.status,
    seo_title_uz: input.seo_title_uz ?? null,
    seo_title_ru: input.seo_title_ru ?? null,
    seo_description_uz: input.seo_description_uz ?? null,
    seo_description_ru: input.seo_description_ru ?? null,
  }
}

export async function createProduct(
  raw: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    await requireSession()
    const parsed = ProductInputSchema.safeParse(raw)
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'Validatsiya xatosi', 'VALIDATION')

    const exists = await db.products.findUnique({ where: { slug: parsed.data.slug }, select: { id: true } })
    if (exists) return fail('Bu slug band, boshqa kiriting', 'SLUG_CONFLICT')

    const created = await db.products.create({
      data: {
        ...productData(parsed.data),
        date_created: new Date(),
        date_updated: new Date(),
        products_images: { create: imageRows(parsed.data.images) },
      },
      select: { id: true, slug: true },
    })
    await logAudit({ action: 'created', entity: 'product', entityId: created.id, summary: parsed.data.name_uz })
    revalidate('products')
    return ok(created)
  } catch (e) {
    return toActionError(e)
  }
}

export async function updateProduct(
  id: string,
  raw: unknown,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')
    const parsed = ProductInputSchema.safeParse(raw)
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'Validatsiya xatosi', 'VALIDATION')

    const conflict = await db.products.findFirst({
      where: { slug: parsed.data.slug, NOT: { id } },
      select: { id: true },
    })
    if (conflict) return fail('Bu slug band, boshqa kiriting', 'SLUG_CONFLICT')

    await db.products.update({
      where: { id },
      data: {
        ...productData(parsed.data),
        date_updated: new Date(),
        products_images: { deleteMany: {}, create: imageRows(parsed.data.images) },
      },
    })
    await logAudit({ action: 'updated', entity: 'product', entityId: id, summary: parsed.data.name_uz })
    revalidate('products')
    return ok({ id, slug: parsed.data.slug })
  } catch (e) {
    return toActionError(e)
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    await requireRole('owner', 'admin')
    if (!id) return fail('id majburiy', 'VALIDATION')
    const refs = await db.inquiries.count({ where: { product_id: id } })
    if (refs > 0) return fail(`${refs} ta so'rov shu mahsulotga bog'langan`, 'FK')
    const p = await db.products.findUnique({ where: { id }, select: { name_uz: true } })
    await db.products.delete({ where: { id } })
    await logAudit({ action: 'deleted', entity: 'product', entityId: id, summary: p?.name_uz ?? id })
    revalidate('products')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function setProductStatus(
  id: string,
  status: 'draft' | 'published' | 'archived',
): Promise<ActionResult> {
  try {
    await requireSession()
    const p = await db.products.update({
      where: { id },
      data: { status, date_updated: new Date() },
      select: { name_uz: true },
    })
    await logAudit({ action: 'status_changed', entity: 'product', entityId: id, summary: `${p.name_uz} → ${status}` })
    revalidate('products')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function setProductFeatured(id: string, featured: boolean): Promise<ActionResult> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')
    const p = await db.products.update({
      where: { id },
      data: { is_featured: featured, date_updated: new Date() },
      select: { name_uz: true },
    })
    await logAudit({
      action: featured ? 'featured' : 'unfeatured',
      entity: 'product',
      entityId: id,
      summary: p.name_uz,
    })
    revalidate('products')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

/** Command-palette typeahead — matches name (UZ/RU) or SKU. */
export async function searchProducts(
  query: string,
): Promise<ActionResult<{ id: string; name: string; status: string }[]>> {
  try {
    await requireSession()
    const q = query.trim()
    if (q.length < 2) return ok([])
    const rows = await db.products.findMany({
      where: {
        OR: [
          { name_uz: { contains: q, mode: 'insensitive' } },
          { name_ru: { contains: q, mode: 'insensitive' } },
          { sku: { contains: q, mode: 'insensitive' } },
        ],
      },
      select: { id: true, name_uz: true, status: true },
      take: 8,
      orderBy: { date_updated: 'desc' },
    })
    return ok(rows.map((r) => ({ id: r.id, name: r.name_uz, status: r.status })))
  } catch (e) {
    return toActionError(e)
  }
}

/** Bulk delete with per-row FK guard. Returns counts (full bulk UI lands in Phase G). */
export async function bulkDeleteProducts(
  ids: string[],
): Promise<ActionResult<{ deleted: number; blocked: number }>> {
  try {
    await requireRole('owner', 'admin')
    if (!ids.length) return fail('Hech narsa tanlanmadi', 'VALIDATION')
    let deleted = 0
    let blocked = 0
    for (const id of ids) {
      const refs = await db.inquiries.count({ where: { product_id: id } })
      if (refs > 0) {
        blocked++
        continue
      }
      await db.products.delete({ where: { id } }).then(() => { deleted++ }).catch(() => { blocked++ })
    }
    await logAudit({ action: 'bulk_deleted', entity: 'product', summary: `${deleted} ta o'chirildi`, metadata: { deleted, blocked } })
    revalidate('products')
    return ok({ deleted, blocked })
  } catch (e) {
    return toActionError(e)
  }
}

export async function bulkSetProductStatus(
  ids: string[],
  status: 'draft' | 'published' | 'archived',
): Promise<ActionResult<{ updated: number }>> {
  try {
    await requireSession()
    if (!ids.length) return fail('Hech narsa tanlanmadi', 'VALIDATION')
    const res = await db.products.updateMany({ where: { id: { in: ids } }, data: { status, date_updated: new Date() } })
    await logAudit({ action: 'bulk_status', entity: 'product', summary: `${res.count} ta → ${status}` })
    revalidate('products')
    return ok({ updated: res.count })
  } catch (e) {
    return toActionError(e)
  }
}

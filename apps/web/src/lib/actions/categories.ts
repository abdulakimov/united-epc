'use server'

import { db } from '@repo/db'
import { revalidate } from '@/lib/revalidate'
import { requireSession, ok, fail, toActionError, type ActionResult } from './_helpers'

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')

    const productCount = await db.products.count({ where: { category_id: id } })
    if (productCount > 0) return fail(`${productCount} ta mahsulot shu kategoriyada`, 'FK')

    const childCount = await db.categories.count({ where: { parent_id: id } })
    if (childCount > 0) return fail(`${childCount} ta ichki kategoriya bor`, 'FK')

    await db.categories.delete({ where: { id } })
    revalidate('categories')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function setCategoryStatus(
  id: string,
  status: 'draft' | 'published' | 'archived',
): Promise<ActionResult> {
  try {
    await requireSession()
    await db.categories.update({ where: { id }, data: { status, date_updated: new Date() } })
    revalidate('categories')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

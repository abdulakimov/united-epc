'use server'

import { db } from '@repo/db'
import { revalidate } from '@/lib/revalidate'
import { requireSession, ok, fail, toActionError, type ActionResult } from './_helpers'

export async function deleteBrand(id: string): Promise<ActionResult> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')
    const refs = await db.products.count({ where: { brand_id: id } })
    if (refs > 0) return fail(`${refs} ta mahsulot shu brendda`, 'FK')
    await db.brands.delete({ where: { id } })
    revalidate('brands')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function setBrandStatus(
  id: string,
  status: 'draft' | 'published' | 'archived',
): Promise<ActionResult> {
  try {
    await requireSession()
    await db.brands.update({ where: { id }, data: { status, date_updated: new Date() } })
    revalidate('brands')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

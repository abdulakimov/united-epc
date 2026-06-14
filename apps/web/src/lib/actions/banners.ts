'use server'

import { db } from '@repo/db'
import { revalidate } from '@/lib/revalidate'
import { requireSession, ok, fail, toActionError, type ActionResult } from './_helpers'

export async function deleteBanner(id: string): Promise<ActionResult> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')
    await db.banners.delete({ where: { id } })
    revalidate('banners')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function setBannerStatus(
  id: string,
  status: 'draft' | 'published' | 'archived',
): Promise<ActionResult> {
  try {
    await requireSession()
    await db.banners.update({ where: { id }, data: { status } })
    revalidate('banners')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

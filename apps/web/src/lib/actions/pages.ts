'use server'

import { db } from '@repo/db'
import { revalidate } from '@/lib/revalidate'
import { requireSession, ok, fail, toActionError, type ActionResult } from './_helpers'

export async function deletePage(id: string): Promise<ActionResult> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')
    await db.pages.delete({ where: { id } })
    revalidate('pages')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function setPageStatus(
  id: string,
  status: 'draft' | 'published' | 'archived',
): Promise<ActionResult> {
  try {
    await requireSession()
    await db.pages.update({ where: { id }, data: { status } })
    revalidate('pages')
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

'use server'

import { db } from '@repo/db'
import { requireSession, ok, fail, toActionError, type ActionResult } from './_helpers'

type InquiryStatus = 'new' | 'contacted' | 'quoted' | 'closed' | 'spam'

const INQUIRY_STATUSES: readonly InquiryStatus[] = ['new', 'contacted', 'quoted', 'closed', 'spam']

export async function setInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<ActionResult> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')
    if (!INQUIRY_STATUSES.includes(status)) return fail('Notog‘ri status', 'VALIDATION')
    // Inquiries are not publicly cached — no revalidate needed.
    await db.inquiries.update({ where: { id }, data: { status } })
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function setInquiryNote(id: string, note: string): Promise<ActionResult> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')
    await db.inquiries.update({ where: { id }, data: { status_comment: note.trim() || null } })
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function deleteInquiry(id: string): Promise<ActionResult> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')
    // Inquiries are not publicly cached — no revalidate needed.
    await db.inquiries.delete({ where: { id } })
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

'use server'

import { db } from '@repo/db'
import { requireSession, requireRole, ok, fail, toActionError, type ActionResult } from './_helpers'
import { logAudit } from '@/lib/audit'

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
    const inq = await db.inquiries.update({ where: { id }, data: { status }, select: { name: true } })
    await logAudit({ action: 'status_changed', entity: 'inquiry', entityId: id, summary: `${inq.name} → ${status}` })
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function setInquiryNote(id: string, note: string): Promise<ActionResult> {
  try {
    await requireSession()
    if (!id) return fail('id majburiy', 'VALIDATION')
    const inq = await db.inquiries.update({
      where: { id },
      data: { status_comment: note.trim() || null },
      select: { name: true },
    })
    await logAudit({ action: 'note', entity: 'inquiry', entityId: id, summary: inq.name })
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

export async function deleteInquiry(id: string): Promise<ActionResult> {
  try {
    await requireRole('owner', 'admin')
    if (!id) return fail('id majburiy', 'VALIDATION')
    const inq = await db.inquiries.findUnique({ where: { id }, select: { name: true } })
    // Inquiries are not publicly cached — no revalidate needed.
    await db.inquiries.delete({ where: { id } })
    await logAudit({ action: 'deleted', entity: 'inquiry', entityId: id, summary: inq?.name ?? id })
    return ok(undefined)
  } catch (e) {
    return toActionError(e)
  }
}

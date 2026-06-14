import 'server-only'
import { Prisma, db } from '@repo/db'
import { getSession } from '@/lib/auth'

export type AuditAction =
  | 'created'
  | 'updated'
  | 'deleted'
  | 'status_changed'
  | 'featured'
  | 'unfeatured'
  | 'note'
  | 'bulk_status'
  | 'bulk_deleted'

interface AuditInput {
  action: AuditAction
  entity: string
  entityId?: string | null
  summary?: string | null
  metadata?: Record<string, unknown>
}

/**
 * Append an accountability entry. Reads the current actor from the session.
 * Wrapped so an audit failure can NEVER break the operation it records.
 */
export async function logAudit(input: AuditInput): Promise<void> {
  try {
    const session = await getSession()
    await db.audit_log.create({
      data: {
        user_id: session?.userId ?? null,
        user_email: session?.email ?? null,
        action: input.action,
        entity: input.entity,
        entity_id: input.entityId ?? null,
        summary: input.summary ?? null,
        ...(input.metadata ? { metadata: input.metadata as Prisma.InputJsonValue } : {}),
      },
    })
  } catch (e) {
    console.error('[audit]', e)
  }
}

import 'server-only'
import { Prisma, db } from '@repo/db'
import { getSession } from '@/lib/auth'
import type { SessionPayload } from '@/lib/session'
import type { AdminRole } from '@/components/admin/nav-config'

/** Uniform result returned by every server action. */
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string }

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data }
}

export function fail(error: string, code?: string): ActionResult<never> {
  return code ? { ok: false, error, code } : { ok: false, error }
}

/** Thrown inside actions; converted to a failed ActionResult by `toActionError`. */
export class ActionError extends Error {
  constructor(
    message: string,
    public code?: string,
  ) {
    super(message)
  }
}

/** Require an authenticated admin session. Throws ActionError otherwise. */
export async function requireSession(): Promise<SessionPayload> {
  const s = await getSession()
  if (!s) throw new ActionError('Tizimga qayta kiring', 'UNAUTHORIZED')
  return s
}

/**
 * Require the current user to hold one of `roles`. Returns the session + role.
 * (Until Phase F adds role to the session token, role is read from the DB.)
 */
export async function requireRole(
  ...roles: AdminRole[]
): Promise<{ session: SessionPayload; role: AdminRole }> {
  const session = await requireSession()
  const user = await db.users.findUnique({
    where: { id: session.userId },
    select: { role: true },
  })
  const role = (user?.role as AdminRole) ?? 'editor'
  if (roles.length && !roles.includes(role)) {
    throw new ActionError('Bu amal uchun ruxsatingiz yo‘q', 'FORBIDDEN')
  }
  return { session, role }
}

/** Map thrown errors (ActionError / known Prisma errors) to a failed ActionResult. */
export function toActionError(e: unknown): ActionResult<never> {
  if (e instanceof ActionError) return fail(e.message, e.code)
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    switch (e.code) {
      case 'P2002':
        return fail('Bu qiymat allaqachon band', 'CONFLICT')
      case 'P2025':
        return fail('Yozuv topilmadi', 'NOT_FOUND')
      case 'P2003':
        return fail("Bog'liq yozuvlar mavjud — avval ularni o'chiring", 'FK')
      case 'P2000':
        return fail('Qiymat juda uzun', 'TOO_LONG')
    }
  }
  console.error('[action]', e)
  return fail('Server xatosi yuz berdi', 'SERVER')
}

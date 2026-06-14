import 'server-only'
import { cookies } from 'next/headers'
import bcrypt from 'bcryptjs'
import { SESSION_COOKIE, verifySession, type SessionPayload } from './session'

/** Read & verify the current admin session from cookies (server components / route handlers). */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies()
  return verifySession(store.get(SESSION_COOKIE)?.value)
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10)
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

export { SESSION_COOKIE, createSessionToken, sessionCookieOptions } from './session'
export type { SessionPayload } from './session'

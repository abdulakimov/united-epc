import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@repo/db'
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
  verifyPassword,
} from '@/lib/auth'

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

// Constant-time guard: run bcrypt even for unknown emails to avoid user enumeration via timing.
const DUMMY_HASH = '$2b$10$PgRHEgOrOko98rx8ZpL1Ge/CZycbgx2DTokmti8BwOoUiTnbazBX2'

// POST /api/auth — login
export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const parsed = LoginSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Email va parol kiriting' }, { status: 400 })
  }

  const user = await db.users.findUnique({ where: { email: parsed.data.email } })
  const ok = await verifyPassword(parsed.data.password, user?.password_hash ?? DUMMY_HASH)
  if (!user || !ok) {
    return NextResponse.json({ error: 'Email yoki parol noto\'g\'ri' }, { status: 401 })
  }

  const token = await createSessionToken(user.id, user.email)
  const res = NextResponse.json({ ok: true, name: user.name ?? user.email })
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions)
  return res
}

// DELETE /api/auth — logout
export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions, maxAge: 0 })
  return res
}

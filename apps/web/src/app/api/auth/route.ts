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
  if (!user || !(await verifyPassword(parsed.data.password, user.password_hash))) {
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

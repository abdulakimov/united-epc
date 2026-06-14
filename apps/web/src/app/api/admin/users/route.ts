import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@repo/db'
import { UserCreateSchema } from '@repo/validators'
import { getSession, hashPassword } from '@/lib/auth'
import { prismaError } from '@/lib/api-error'

// POST — create user
export async function POST(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const p = UserCreateSchema.safeParse(await req.json().catch(() => null))
  if (!p.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: p.error.issues }, { status: 400 })
  if (await db.users.findUnique({ where: { email: p.data.email } }))
    return NextResponse.json({ error: 'Bu email band' }, { status: 409 })
  const u = await db.users.create({
    data: {
      email: p.data.email,
      name: p.data.name ?? null,
      role: p.data.role,
      password_hash: await hashPassword(p.data.password),
    },
    select: { id: true },
  })
  return NextResponse.json({ ok: true, id: u.id })
}

// PATCH — change password { id, password }
export async function PATCH(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const schema = z.object({ id: z.string().uuid(), password: z.string().min(6) })
  const p = schema.safeParse(await req.json().catch(() => null))
  if (!p.success) return NextResponse.json({ error: 'Parol kamida 6 belgi' }, { status: 400 })
  try {
    await db.users.update({ where: { id: p.data.id }, data: { password_hash: await hashPassword(p.data.password) } })
    return NextResponse.json({ ok: true })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

// DELETE — ?id= (block deleting the last admin)
export async function DELETE(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  const total = await db.users.count()
  if (total <= 1) return NextResponse.json({ error: "Oxirgi foydalanuvchini o'chirib bo'lmaydi" }, { status: 409 })
  try {
    await db.users.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

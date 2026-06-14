import { NextRequest, NextResponse } from 'next/server'
import { db } from '@repo/db'
import { InquiryStatusSchema } from '@repo/validators'
import { getSession } from '@/lib/auth'
import { prismaError } from '@/lib/api-error'

// PATCH — update inquiry status
export async function PATCH(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const p = InquiryStatusSchema.safeParse(await req.json().catch(() => null))
  if (!p.success) return NextResponse.json({ error: 'Validatsiya xatosi' }, { status: 400 })
  try {
    await db.inquiries.update({ where: { id: p.data.id }, data: { status: p.data.status } })
    return NextResponse.json({ ok: true })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

// DELETE — ?id=
export async function DELETE(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id majburiy' }, { status: 400 })
  try {
    await db.inquiries.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (e) { const r = prismaError(e); if (r) return r; throw e }
}

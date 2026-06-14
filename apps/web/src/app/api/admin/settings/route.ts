import { NextRequest, NextResponse } from 'next/server'
import { db } from '@repo/db'
import { SettingsInputSchema } from '@repo/validators'
import { getSession } from '@/lib/auth'
import { revalidate } from '@/lib/revalidate'

// PUT /api/admin/settings — upsert the singleton (id=1)
export async function PUT(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const p = SettingsInputSchema.safeParse(await req.json().catch(() => null))
  if (!p.success) return NextResponse.json({ error: 'Validatsiya xatosi', issues: p.error.issues }, { status: 400 })

  const d = {
    phone: p.data.phone ?? null,
    phone_secondary: p.data.phone_secondary ?? null,
    email: p.data.email ? p.data.email : null,
    address_uz: p.data.address_uz ?? null,
    address_ru: p.data.address_ru ?? null,
    telegram: p.data.telegram ?? null,
    instagram: p.data.instagram ?? null,
    working_hours_uz: p.data.working_hours_uz ?? null,
    working_hours_ru: p.data.working_hours_ru ?? null,
    about_short_uz: p.data.about_short_uz ?? null,
    about_short_ru: p.data.about_short_ru ?? null,
  }

  await db.settings.upsert({ where: { id: 1 }, update: d, create: { id: 1, ...d } })
  revalidate('settings')
  return NextResponse.json({ ok: true })
}

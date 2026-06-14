import { NextResponse } from 'next/server'
import { Prisma } from '@repo/db'

/**
 * Map known Prisma errors to clean HTTP responses. Returns null for unknown
 * errors so the caller can rethrow. Usage:
 *   try { ... } catch (e) { const r = prismaError(e); if (r) return r; throw e }
 */
export function prismaError(e: unknown): NextResponse | null {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    switch (e.code) {
      case 'P2002': // unique constraint
        return NextResponse.json({ error: 'Bu qiymat band', code: 'SLUG_CONFLICT' }, { status: 409 })
      case 'P2025': // record not found
        return NextResponse.json({ error: 'Topilmadi' }, { status: 404 })
      case 'P2003': // FK violation
        return NextResponse.json({ error: "Bog'liq yozuvlar mavjud — avval ularni o'chiring" }, { status: 409 })
      case 'P2000': // value too long
        return NextResponse.json({ error: 'Qiymat juda uzun' }, { status: 400 })
    }
  }
  return null
}

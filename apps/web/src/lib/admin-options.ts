import 'server-only'
import { db } from '@repo/db'

/** Category & brand options for admin select inputs (name in Uzbek). */
export async function getFormOptions() {
  const [categories, brands] = await Promise.all([
    db.categories.findMany({ orderBy: { name_uz: 'asc' }, select: { id: true, name_uz: true } }),
    db.brands.findMany({ orderBy: { name_uz: 'asc' }, select: { id: true, name_uz: true } }),
  ])
  return {
    categories: categories.map((c) => ({ id: c.id, name: c.name_uz })),
    brands: brands.map((b) => ({ id: b.id, name: b.name_uz })),
  }
}

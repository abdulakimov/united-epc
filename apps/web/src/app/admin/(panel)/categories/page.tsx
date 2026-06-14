import Link from 'next/link'
import { db } from '@repo/db'
import { Plus, Pencil } from 'lucide-react'
import { DeleteButton } from '@/components/admin/delete-button'

export const dynamic = 'force-dynamic'

export default async function AdminCategoriesPage() {
  const cats = await db.categories.findMany({
    orderBy: [{ sort: 'asc' }, { name_uz: 'asc' }],
    select: {
      id: true, name_uz: true, slug: true, status: true, show_in_menu: true,
      categories: { select: { name_uz: true } },
      _count: { select: { products: true } },
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark">Kategoriyalar</h1>
          <p className="mt-0.5 text-sm text-neutral-500">{cats.length} ta</p>
        </div>
        <Link href="/admin/categories/new" className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover">
          <Plus className="size-4" /> Yangi
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        {cats.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-400">Kategoriya yo'q</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Nomi</th>
                <th className="px-4 py-2.5 font-medium">Slug</th>
                <th className="px-4 py-2.5 font-medium">Ota</th>
                <th className="px-4 py-2.5 font-medium">Mahsulot</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c.id} className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50">
                  <td className="px-4 py-2.5 font-medium text-neutral-800">{c.name_uz}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{c.slug}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{c.categories?.name_uz ?? '—'}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{c._count.products}</td>
                  <td className="px-4 py-2.5"><span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">{c.status}</span></td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/categories/${c.id}`} className="rounded p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-brand"><Pencil className="size-4" /></Link>
                      <DeleteButton url={`/api/admin/categories?id=${c.id}`} confirmText={`"${c.name_uz}" o'chirilsinmi?`} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

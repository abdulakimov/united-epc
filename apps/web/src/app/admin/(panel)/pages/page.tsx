import Link from 'next/link'
import { db } from '@repo/db'
import { Plus, Pencil } from 'lucide-react'
import { DeleteButton } from '@/components/admin/delete-button'

export const dynamic = 'force-dynamic'

export default async function AdminPagesPage() {
  const pages = await db.pages.findMany({ orderBy: { slug: 'asc' }, select: { id: true, slug: true, title_uz: true, status: true } })
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-dark">Sahifalar</h1><p className="mt-0.5 text-sm text-neutral-500">{pages.length} ta</p></div>
        <Link href="/admin/pages/new" className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"><Plus className="size-4" /> Yangi</Link>
      </div>
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        {pages.length === 0 ? <p className="py-12 text-center text-sm text-neutral-400">Sahifa yo'q</p> : (
          <table className="w-full text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-xs uppercase text-neutral-500"><tr><th className="px-4 py-2.5 font-medium">Slug</th><th className="px-4 py-2.5 font-medium">Sarlavha</th><th className="px-4 py-2.5 font-medium">Status</th><th /></tr></thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p.id} className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50">
                  <td className="px-4 py-2.5 font-medium text-neutral-800">{p.slug}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{p.title_uz ?? '—'}</td>
                  <td className="px-4 py-2.5"><span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">{p.status}</span></td>
                  <td className="px-4 py-2.5"><div className="flex items-center justify-end gap-1"><Link href={`/admin/pages/${p.id}`} className="rounded p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-brand"><Pencil className="size-4" /></Link><DeleteButton url={`/api/admin/pages?id=${p.id}`} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

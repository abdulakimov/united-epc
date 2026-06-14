import Link from 'next/link'
import { db } from '@repo/db'
import { Plus, Pencil } from 'lucide-react'
import { CldImage } from '@/components/shared/cld-image'
import { DeleteButton } from '@/components/admin/delete-button'

export const dynamic = 'force-dynamic'

export default async function AdminBrandsPage() {
  const brands = await db.brands.findMany({
    orderBy: [{ sort: 'asc' }, { name_uz: 'asc' }],
    select: {
      id: true, name_uz: true, slug: true, status: true, logo_public_id: true,
      _count: { select: { products: true } },
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Brendlar</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{brands.length} ta</p>
        </div>
        <Link href="/admin/brands/new" className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-brand-hover">
          <Plus className="size-4" /> Yangi
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {brands.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Brend yo'q</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Logo</th>
                <th className="px-4 py-2.5 font-medium">Nomi</th>
                <th className="px-4 py-2.5 font-medium">Slug</th>
                <th className="px-4 py-2.5 font-medium">Mahsulot</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {brands.map((b) => (
                <tr key={b.id} className="border-b border-border last:border-0 hover:bg-accent">
                  <td className="px-4 py-2">
                    <div className="flex h-9 w-16 items-center justify-center overflow-hidden rounded bg-muted">
                      {b.logo_public_id ? <CldImage publicId={b.logo_public_id} alt="" width={64} height={36} className="max-h-8 w-auto object-contain" /> : <span className="text-xs text-muted-foreground">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-foreground">{b.name_uz}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{b.slug}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{b._count.products}</td>
                  <td className="px-4 py-2.5"><span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{b.status}</span></td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/brands/${b.id}`} className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-brand"><Pencil className="size-4" /></Link>
                      <DeleteButton url={`/api/admin/brands?id=${b.id}`} confirmText={`"${b.name_uz}" o'chirilsinmi?`} />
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

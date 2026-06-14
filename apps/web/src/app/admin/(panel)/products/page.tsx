import Link from 'next/link'
import { db } from '@repo/db'
import { Plus, Pencil, Search, Sparkles } from 'lucide-react'
import { CldImage } from '@/components/shared/cld-image'
import { DeleteButton } from '@/components/admin/delete-button'

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 20

const STATUS_BADGE: Record<string, string> = {
  published: 'bg-green-100 text-green-700',
  draft: 'bg-neutral-100 text-neutral-600',
  archived: 'bg-amber-100 text-amber-700',
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
  const sp = await searchParams
  const q = sp.q?.trim() ?? ''
  const status = sp.status ?? ''
  const page = Math.max(1, Number(sp.page) || 1)

  const where = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { name_uz: { contains: q, mode: 'insensitive' as const } },
            { name_ru: { contains: q, mode: 'insensitive' as const } },
            { sku: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }

  const [items, total] = await Promise.all([
    db.products.findMany({
      where,
      orderBy: { date_updated: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true, name_uz: true, slug: true, sku: true, status: true,
        categories: { select: { name_uz: true } },
        products_images: { where: { is_primary: true }, take: 1, select: { cloudinary_public_id: true } },
      },
    }),
    db.products.count({ where }),
  ])
  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark">Mahsulotlar</h1>
          <p className="mt-0.5 text-sm text-neutral-500">{total} ta mahsulot</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products/import" className="flex items-center gap-1.5 rounded-lg border border-brand px-4 py-2.5 text-sm font-semibold text-brand hover:bg-brand-light">
            <Sparkles className="size-4" /> AI import
          </Link>
          <Link href="/admin/products/new" className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover">
            <Plus className="size-4" /> Yangi mahsulot
          </Link>
        </div>
      </div>

      <form className="flex gap-3" action="/admin/products">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
          <input name="q" defaultValue={q} placeholder="Qidirish (nom, SKU)..." className="h-10 w-full rounded-lg border border-neutral-300 pl-9 pr-3 text-sm outline-none focus:border-brand" />
        </div>
        <select name="status" defaultValue={status} className="h-10 rounded-lg border border-neutral-300 px-3 text-sm outline-none focus:border-brand">
          <option value="">Barcha status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <button className="rounded-lg border border-neutral-300 px-4 text-sm font-medium text-neutral-600 hover:border-brand">Filtr</button>
      </form>

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        {items.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-400">Mahsulot topilmadi</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-left text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Rasm</th>
                <th className="px-4 py-2.5 font-medium">Nomi</th>
                <th className="px-4 py-2.5 font-medium">SKU</th>
                <th className="px-4 py-2.5 font-medium">Kategoriya</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50">
                  <td className="px-4 py-2">
                    <div className="flex size-10 items-center justify-center overflow-hidden rounded bg-neutral-100">
                      {p.products_images[0]?.cloudinary_public_id ? (
                        <CldImage publicId={p.products_images[0].cloudinary_public_id} alt="" width={40} height={40} className="size-full object-contain" />
                      ) : (
                        <span className="text-xs text-neutral-300">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2 font-medium text-neutral-800">{p.name_uz}</td>
                  <td className="px-4 py-2 text-neutral-500">{p.sku ?? '—'}</td>
                  <td className="px-4 py-2 text-neutral-500">{p.categories?.name_uz ?? '—'}</td>
                  <td className="px-4 py-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_BADGE[p.status] ?? 'bg-neutral-100'}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/products/${p.id}`} className="rounded p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-brand" title="Tahrirlash">
                        <Pencil className="size-4" />
                      </Link>
                      <DeleteButton url={`/api/admin/products?id=${p.id}`} confirmText={`"${p.name_uz}" o'chirilsinmi?`} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/admin/products?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(p) })}`}
              className={`rounded-lg px-3 py-1.5 text-sm ${p === page ? 'bg-brand text-white' : 'border border-neutral-300 text-neutral-600 hover:border-brand'}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

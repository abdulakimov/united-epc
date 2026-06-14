import Link from 'next/link'
import { db } from '@repo/db'
import { Plus, Pencil } from 'lucide-react'
import { CldImage } from '@/components/shared/cld-image'
import { DeleteButton } from '@/components/admin/delete-button'

export const dynamic = 'force-dynamic'

export default async function AdminBannersPage() {
  const banners = await db.banners.findMany({ orderBy: { sort: 'asc' }, select: { id: true, title_uz: true, image_public_id: true, link: true, status: true, sort: true } })
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-foreground">Bannerlar</h1><p className="mt-0.5 text-sm text-muted-foreground">{banners.length} ta</p></div>
        <Link href="/admin/banners/new" className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-brand-hover"><Plus className="size-4" /> Yangi</Link>
      </div>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {banners.length === 0 ? <p className="py-12 text-center text-sm text-muted-foreground">Banner yo'q</p> : (
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="px-4 py-2.5 font-medium">Rasm</th><th className="px-4 py-2.5 font-medium">Sarlavha</th><th className="px-4 py-2.5 font-medium">Havola</th><th className="px-4 py-2.5 font-medium">Tartib</th><th className="px-4 py-2.5 font-medium">Status</th><th /></tr>
            </thead>
            <tbody>
              {banners.map((b) => (
                <tr key={b.id} className="border-b border-border last:border-0 hover:bg-accent">
                  <td className="px-4 py-2"><div className="flex h-10 w-20 items-center justify-center overflow-hidden rounded bg-muted">{b.image_public_id ? <CldImage publicId={b.image_public_id} alt="" width={80} height={40} className="size-full object-cover" /> : <span className="text-xs text-muted-foreground">—</span>}</div></td>
                  <td className="px-4 py-2.5 font-medium text-foreground">{b.title_uz ?? '—'}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{b.link ?? '—'}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{b.sort ?? '—'}</td>
                  <td className="px-4 py-2.5"><span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{b.status}</span></td>
                  <td className="px-4 py-2.5"><div className="flex items-center justify-end gap-1"><Link href={`/admin/banners/${b.id}`} className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-brand"><Pencil className="size-4" /></Link><DeleteButton url={`/api/admin/banners?id=${b.id}`} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

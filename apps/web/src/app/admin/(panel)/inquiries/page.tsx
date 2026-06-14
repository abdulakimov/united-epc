import { db } from '@repo/db'
import { InquiryStatusSelect } from '@/components/admin/inquiry-status-select'
import { DeleteButton } from '@/components/admin/delete-button'

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 30

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>
}) {
  const sp = await searchParams
  const status = sp.status ?? ''
  const page = Math.max(1, Number(sp.page) || 1)
  const where = status ? { status } : {}

  const [items, total] = await Promise.all([
    db.inquiries.findMany({
      where, orderBy: { date_created: 'desc' },
      skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      select: {
        id: true, name: true, phone: true, email: true, company: true, message: true,
        quantity: true, status: true, source: true, date_created: true,
        products: { select: { name_uz: true, slug: true } },
      },
    }),
    db.inquiries.count({ where }),
  ])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-foreground">So'rovlar</h1><p className="mt-0.5 text-sm text-muted-foreground">{total} ta</p></div>
        <form action="/admin/inquiries">
          <select name="status" defaultValue={status} className="h-9 rounded-lg border border-input px-3 text-sm outline-none focus:border-brand">
            <option value="">Barchasi</option>
            <option value="new">Yangi</option>
            <option value="contacted">Bog'lanildi</option>
            <option value="quoted">Narx berildi</option>
            <option value="closed">Yopildi</option>
            <option value="spam">Spam</option>
          </select>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {items.length === 0 ? <p className="py-12 text-center text-sm text-muted-foreground">So'rov yo'q</p> : (
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Mijoz</th>
                <th className="px-4 py-2.5 font-medium">Aloqa</th>
                <th className="px-4 py-2.5 font-medium">Xabar</th>
                <th className="px-4 py-2.5 font-medium">Mahsulot</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Sana</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((inq) => (
                <tr key={inq.id} className="border-b border-border align-top last:border-0 hover:bg-accent">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{inq.name}</p>
                    {inq.company && <p className="text-xs text-muted-foreground">{inq.company}</p>}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <p>{inq.phone}</p>
                    {inq.email && <p className="text-xs text-muted-foreground">{inq.email}</p>}
                  </td>
                  <td className="max-w-xs px-4 py-3 text-xs text-muted-foreground">
                    {inq.message ? <span className="line-clamp-3">{inq.message}</span> : '—'}
                    {inq.quantity && <span className="mt-1 block text-muted-foreground">Soni: {inq.quantity}</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{inq.products?.name_uz ?? (inq.source ?? '—')}</td>
                  <td className="px-4 py-3"><InquiryStatusSelect id={inq.id} status={inq.status} /></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{inq.date_created ? new Date(inq.date_created).toLocaleDateString('uz') : ''}</td>
                  <td className="px-4 py-3"><DeleteButton url={`/api/admin/inquiries?id=${inq.id}`} confirmText="So'rov o'chirilsinmi?" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

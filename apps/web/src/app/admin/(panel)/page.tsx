import Link from 'next/link'
import { db } from '@repo/db'
import { Package, FolderTree, Tag, Inbox } from 'lucide-react'

export const dynamic = 'force-dynamic'

async function getStats() {
  const [products, published, categories, brands, inquiries, newInquiries, recent] =
    await Promise.all([
      db.products.count(),
      db.products.count({ where: { status: 'published' } }),
      db.categories.count(),
      db.brands.count(),
      db.inquiries.count(),
      db.inquiries.count({ where: { status: 'new' } }),
      db.inquiries.findMany({
        orderBy: { date_created: 'desc' },
        take: 5,
        select: { id: true, name: true, phone: true, status: true, date_created: true },
      }),
    ])
  return { products, published, categories, brands, inquiries, newInquiries, recent }
}

const STATUS_LABEL: Record<string, string> = {
  new: 'Yangi',
  contacted: "Bog'lanildi",
  quoted: 'Narx berildi',
  closed: 'Yopildi',
  spam: 'Spam',
}

export default async function DashboardPage() {
  const s = await getStats()

  const cards = [
    { label: 'Mahsulotlar', value: s.products, sub: `${s.published} published`, icon: Package, href: '/admin/products' },
    { label: 'Kategoriyalar', value: s.categories, icon: FolderTree, href: '/admin/categories' },
    { label: 'Brendlar', value: s.brands, icon: Tag, href: '/admin/brands' },
    { label: "So'rovlar", value: s.inquiries, sub: `${s.newInquiries} yangi`, icon: Inbox, href: '/admin/inquiries' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-dark">Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-500">UNITED EPC admin paneli</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <Link
              key={c.label}
              href={c.href}
              className="rounded-xl border border-neutral-200 bg-white p-5 transition-colors hover:border-brand"
            >
              <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-brand-light">
                <Icon className="size-4.5 text-brand" />
              </div>
              <p className="text-2xl font-bold text-dark">{c.value}</p>
              <p className="text-sm text-neutral-500">{c.label}</p>
              {c.sub && <p className="mt-0.5 text-xs text-neutral-400">{c.sub}</p>}
            </Link>
          )
        })}
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 px-5 py-3">
          <h2 className="text-sm font-semibold text-dark">So'nggi so'rovlar</h2>
        </div>
        {s.recent.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-neutral-400">So'rovlar yo'q</p>
        ) : (
          <table className="w-full text-sm">
            <tbody>
              {s.recent.map((inq) => (
                <tr key={inq.id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-5 py-3 font-medium text-neutral-800">{inq.name}</td>
                  <td className="px-5 py-3 text-neutral-500">{inq.phone}</td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                      {STATUS_LABEL[inq.status] ?? inq.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-xs text-neutral-400">
                    {inq.date_created ? new Date(inq.date_created).toLocaleDateString('uz') : ''}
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

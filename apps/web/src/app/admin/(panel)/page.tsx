import Link from 'next/link'
import { db } from '@repo/db'
import { Package, FolderTree, Tag, Inbox, Plus, Sparkles, ArrowRight } from 'lucide-react'
import { PageHeader } from '@/components/admin/ui/page-header'
import { StatCard } from '@/components/admin/ui/stat-card'
import { EmptyState } from '@/components/admin/ui/empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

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
        take: 6,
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

const STATUS_VARIANT: Record<string, React.ComponentProps<typeof Badge>['variant']> = {
  new: 'status-new',
  contacted: 'status-contacted',
  quoted: 'status-quoted',
  closed: 'status-closed',
  spam: 'status-spam',
}

export default async function DashboardPage() {
  const s = await getStats()

  return (
    <div className="space-y-6">
      <PageHeader title="Boshqaruv paneli" description="UNITED EPC katalog boshqaruvi">
        <Button asChild variant="secondary" size="sm">
          <Link href="/admin/products/import">
            <Sparkles className="size-4" /> AI import
          </Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/admin/products/new">
            <Plus className="size-4" /> Yangi mahsulot
          </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Mahsulotlar"
          value={s.products}
          sub={`${s.published} ta chop etilgan`}
          icon={Package}
          href="/admin/products"
          accent="brand"
        />
        <StatCard label="Kategoriyalar" value={s.categories} icon={FolderTree} href="/admin/categories" accent="info" />
        <StatCard label="Brendlar" value={s.brands} icon={Tag} href="/admin/brands" accent="success" />
        <StatCard
          label="So'rovlar"
          value={s.inquiries}
          sub={`${s.newInquiries} ta yangi`}
          icon={Inbox}
          href="/admin/inquiries"
          accent={s.newInquiries > 0 ? 'warning' : 'brand'}
        />
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <h2 className="text-sm font-semibold text-foreground">So'nggi so'rovlar</h2>
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
          >
            Barchasi <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {s.recent.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="So'rovlar yo'q"
            description="Mijozlar saytdan so'rov yuborganda ular shu yerda paydo bo'ladi."
            className="m-4 border-0 bg-transparent py-10"
          />
        ) : (
          <ul className="divide-y divide-border">
            {s.recent.map((inq) => (
              <li key={inq.id}>
                <Link
                  href={`/admin/inquiries?focus=${inq.id}`}
                  className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-accent/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{inq.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{inq.phone}</p>
                  </div>
                  <Badge variant={STATUS_VARIANT[inq.status] ?? 'default'}>
                    {STATUS_LABEL[inq.status] ?? inq.status}
                  </Badge>
                  <span className="hidden w-20 shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:block">
                    {inq.date_created ? new Date(inq.date_created).toLocaleDateString('uz') : ''}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

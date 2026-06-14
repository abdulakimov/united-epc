import * as React from 'react'
import Link from 'next/link'
import { db } from '@repo/db'
import {
  Package,
  FolderTree,
  Tag,
  Inbox,
  Plus,
  Sparkles,
  ArrowRight,
  BellRing,
  CheckCircle2,
  ImageOff,
  CircleDollarSign,
  FolderX,
  PackageX,
  FileEdit,
  PenLine,
} from 'lucide-react'
import { PageHeader } from '@/components/admin/ui/page-header'
import { StatCard } from '@/components/admin/ui/stat-card'
import { EmptyState } from '@/components/admin/ui/empty-state'
import { DashboardCard } from '@/components/admin/dashboard/dashboard-card'
import {
  InquiriesAreaChart,
  PipelineBarChart,
  ProductsDonutChart,
  TopCategoriesChart,
} from '@/components/admin/dashboard/dashboard-charts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

const TREND_DAYS = 30

function pad(n: number): string {
  return String(n).padStart(2, '0')
}
function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
function startOfDayDaysAgo(n: number): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return d
}

type StatusRow = { status: string; _count: { _all: number } }
function countFor(rows: StatusRow[], status: string): number {
  return rows.find((r) => r.status === status)?._count._all ?? 0
}

const STATUS_META: Record<string, { label: string; color: string }> = {
  new: { label: 'Yangi', color: 'var(--color-status-new)' },
  contacted: { label: "Bog'lanildi", color: 'var(--color-status-contacted)' },
  quoted: { label: 'Narx berildi', color: 'var(--color-status-quoted)' },
  closed: { label: 'Yopildi', color: 'var(--color-status-closed)' },
  spam: { label: 'Spam', color: 'var(--color-status-spam)' },
}
const STATUS_ORDER = ['new', 'contacted', 'quoted', 'closed', 'spam'] as const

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
const PRODUCT_STATUS: Record<string, { label: string; dot: string }> = {
  published: { label: 'Chop etilgan', dot: 'bg-success' },
  draft: { label: 'Qoralama', dot: 'bg-brand' },
  archived: { label: 'Arxiv', dot: 'bg-muted-foreground' },
}

async function getDashboardData() {
  const since = startOfDayDaysAgo(TREND_DAYS - 1)
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

  const [
    productStatusRows,
    categoriesCount,
    brandsCount,
    inquiryStatusRows,
    newInquiries,
    overdue,
    trendRows,
    topCats,
    noImage,
    missingPrice,
    noCategory,
    outOfStock,
    recentInquiries,
    recentProducts,
  ] = await Promise.all([
    db.products.groupBy({ by: ['status'], _count: { _all: true } }),
    db.categories.count(),
    db.brands.count(),
    db.inquiries.groupBy({ by: ['status'], _count: { _all: true } }),
    db.inquiries.count({ where: { status: 'new' } }),
    db.inquiries.count({ where: { status: 'new', date_created: { lt: dayAgo } } }),
    db.inquiries.findMany({ where: { date_created: { gte: since } }, select: { date_created: true } }),
    db.categories.findMany({
      select: { id: true, name_uz: true, _count: { select: { products: true } } },
      orderBy: { products: { _count: 'desc' } },
      take: 6,
    }),
    db.products.count({ where: { status: 'published', products_images: { none: {} } } }),
    db.products.count({ where: { status: 'published', price_on_request: false, price: null } }),
    db.products.count({ where: { category_id: null } }),
    db.products.count({ where: { status: 'published', in_stock: false } }),
    db.inquiries.findMany({
      orderBy: { date_created: 'desc' },
      take: 6,
      select: { id: true, name: true, phone: true, status: true, date_created: true },
    }),
    db.products.findMany({
      orderBy: { date_updated: 'desc' },
      take: 5,
      select: { id: true, name_uz: true, status: true, date_updated: true },
    }),
  ])

  // ── Trend: bucket inquiries into the last 30 local days ──
  const days: { key: string; label: string; count: number }[] = []
  const cursor = new Date(since)
  for (let i = 0; i < TREND_DAYS; i++) {
    days.push({ key: dayKey(cursor), label: `${pad(cursor.getDate())}.${pad(cursor.getMonth() + 1)}`, count: 0 })
    cursor.setDate(cursor.getDate() + 1)
  }
  const dayIndex = new Map(days.map((d, i) => [d.key, i]))
  for (const r of trendRows) {
    if (!r.date_created) continue
    const i = dayIndex.get(dayKey(new Date(r.date_created)))
    if (i === undefined) continue
    const day = days[i]
    if (day) day.count++
  }
  const trend = days.map((d) => ({ label: d.label, count: d.count }))
  const trendTotal = trend.reduce((a, d) => a + d.count, 0)

  // ── Inquiry pipeline ──
  const pipeline = STATUS_ORDER.map((s) => {
    const meta = STATUS_META[s] ?? { label: s, color: 'var(--color-muted-foreground)' }
    return { label: meta.label, count: countFor(inquiryStatusRows, s), color: meta.color }
  })
  const inquiriesTotal = inquiryStatusRows.reduce((a, r) => a + r._count._all, 0)

  // ── Products by status ──
  const published = countFor(productStatusRows, 'published')
  const draft = countFor(productStatusRows, 'draft')
  const archived = countFor(productStatusRows, 'archived')
  const productsTotal = productStatusRows.reduce((a, r) => a + r._count._all, 0)
  const productDonut = [
    { label: 'Chop etilgan', count: published, color: 'var(--color-success)' },
    { label: 'Qoralama', count: draft, color: 'var(--color-brand)' },
    { label: 'Arxiv', count: archived, color: 'var(--color-muted-foreground)' },
  ].filter((d) => d.count > 0)

  // ── Top categories ──
  const topCategories = topCats
    .map((c) => ({ name: c.name_uz, count: c._count.products }))
    .filter((c) => c.count > 0)

  // ── Catalog health ──
  const health = [
    { label: 'Rasmsiz mahsulot', count: noImage, icon: ImageOff, href: '/admin/products' },
    { label: 'Narxi kiritilmagan', count: missingPrice, icon: CircleDollarSign, href: '/admin/products' },
    { label: 'Kategoriyasiz', count: noCategory, icon: FolderX, href: '/admin/products' },
    { label: 'Tugagan (chop etilgan)', count: outOfStock, icon: PackageX, href: '/admin/products' },
    { label: 'Qoralama', count: draft, icon: FileEdit, href: '/admin/products?status=draft' },
  ]

  return {
    productsTotal,
    published,
    categoriesCount,
    brandsCount,
    inquiriesTotal,
    newInquiries,
    overdue,
    trend,
    trendTotal,
    pipeline,
    productDonut,
    topCategories,
    health,
    recentInquiries,
    recentProducts,
  }
}

export default async function DashboardPage() {
  const s = await getDashboardData()
  const overdue = s.overdue > 0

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

      {/* ── Unanswered inquiries banner ─────────────────────────────────── */}
      {s.newInquiries > 0 ? (
        <div
          className={cn(
            'flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between',
            overdue ? 'border-destructive/30 bg-destructive/10' : 'border-warning/30 bg-warning/10',
          )}
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-lg',
                overdue ? 'bg-destructive/15 text-destructive' : 'bg-warning/15 text-warning',
              )}
            >
              <BellRing className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {s.newInquiries} ta javobsiz so'rov
              </p>
              <p className="text-xs text-muted-foreground">
                {overdue
                  ? `${s.overdue} tasi 24 soatdan oshib ketgan — tezroq bog'laning`
                  : "Yangi mijoz so'rovlari javob kutmoqda"}
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant={overdue ? 'destructive' : 'default'}>
            <Link href="/admin/inquiries">
              Ko'rib chiqish <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-success/30 bg-success/10 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-success/15 text-success">
            <CheckCircle2 className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Barcha so'rovlarga javob berilgan</p>
            <p className="text-xs text-muted-foreground">Javobsiz mijoz so'rovi yo'q — zo'r!</p>
          </div>
        </div>
      )}

      {/* ── KPI tiles ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Mahsulotlar"
          value={s.productsTotal}
          sub={`${s.published} ta chop etilgan`}
          icon={Package}
          href="/admin/products"
          accent="brand"
        />
        <StatCard label="Kategoriyalar" value={s.categoriesCount} icon={FolderTree} href="/admin/categories" accent="info" />
        <StatCard label="Brendlar" value={s.brandsCount} icon={Tag} href="/admin/brands" accent="success" />
        <StatCard
          label="So'rovlar"
          value={s.inquiriesTotal}
          sub={`${s.newInquiries} ta yangi`}
          icon={Inbox}
          href="/admin/inquiries"
          accent={s.newInquiries > 0 ? 'warning' : 'brand'}
        />
      </div>

      {/* ── Trend + pipeline ────────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardCard
          title="So'rovlar oqimi"
          hint={`So'nggi ${TREND_DAYS} kun · ${s.trendTotal} ta`}
          className="lg:col-span-2"
        >
          {s.trendTotal === 0 ? (
            <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
              So'nggi {TREND_DAYS} kunda so'rov bo'lmagan
            </div>
          ) : (
            <InquiriesAreaChart data={s.trend} />
          )}
        </DashboardCard>

        <DashboardCard title="So'rov bosqichlari" hint={`Jami ${s.inquiriesTotal} ta`}>
          {s.inquiriesTotal === 0 ? (
            <div className="flex h-[230px] items-center justify-center text-sm text-muted-foreground">
              So'rovlar yo'q
            </div>
          ) : (
            <PipelineBarChart data={s.pipeline} />
          )}
        </DashboardCard>
      </div>

      {/* ── Health + categories + product mix ───────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardCard title="Katalog salomatligi" hint="E'tibor talab qiladigan joylar">
          <ul className="space-y-1">
            {s.health.map((h) => {
              const ok = h.count === 0
              const Icon = ok ? CheckCircle2 : h.icon
              return (
                <li key={h.label}>
                  <Link
                    href={h.href}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-accent/50"
                  >
                    <span
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-lg',
                        ok ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning',
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="flex-1 text-sm text-foreground">{h.label}</span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
                        ok ? 'text-muted-foreground' : 'bg-warning/15 text-warning',
                      )}
                    >
                      {ok ? '✓' : h.count}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </DashboardCard>

        <DashboardCard title="Top kategoriyalar" hint="Mahsulot soni bo'yicha">
          {s.topCategories.length === 0 ? (
            <div className="flex h-[240px] items-center justify-center text-sm text-muted-foreground">
              Ma'lumot yo'q
            </div>
          ) : (
            <TopCategoriesChart data={s.topCategories} />
          )}
        </DashboardCard>

        <DashboardCard title="Mahsulot holati" hint={`Jami ${s.productsTotal} ta`}>
          {s.productsTotal === 0 ? (
            <div className="flex h-[160px] items-center justify-center text-sm text-muted-foreground">
              Mahsulot yo'q
            </div>
          ) : (
            <ProductsDonutChart data={s.productDonut} total={s.productsTotal} />
          )}
        </DashboardCard>
      </div>

      {/* ── Recent activity ─────────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardCard title="So'nggi so'rovlar" href="/admin/inquiries" bodyClassName="p-0">
          {s.recentInquiries.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="So'rovlar yo'q"
              description="Mijozlar saytdan so'rov yuborganda ular shu yerda paydo bo'ladi."
              className="m-4 border-0 bg-transparent py-10"
            />
          ) : (
            <ul className="divide-y divide-border">
              {s.recentInquiries.map((inq) => (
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
        </DashboardCard>

        <DashboardCard title="So'nggi tahrirlar" href="/admin/products" bodyClassName="p-0">
          {s.recentProducts.length === 0 ? (
            <EmptyState
              icon={Package}
              title="Mahsulotlar yo'q"
              description="Yangi mahsulot qo'shganingizda bu yerda ko'rinadi."
              className="m-4 border-0 bg-transparent py-10"
            />
          ) : (
            <ul className="divide-y divide-border">
              {s.recentProducts.map((p) => {
                const meta = PRODUCT_STATUS[p.status] ?? { label: p.status, dot: 'bg-muted-foreground' }
                return (
                  <li key={p.id}>
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-accent/50"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <PenLine className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">{p.name_uz}</p>
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span className={cn('size-1.5 rounded-full', meta.dot)} />
                          {meta.label}
                        </p>
                      </div>
                      <span className="hidden w-20 shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:block">
                        {p.date_updated ? new Date(p.date_updated).toLocaleDateString('uz') : ''}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </DashboardCard>
      </div>
    </div>
  )
}

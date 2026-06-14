import Link from 'next/link'
import { db } from '@repo/db'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/admin/ui/page-header'
import { PagesTable, type PageRow } from '@/components/admin/pages-table'

export const dynamic = 'force-dynamic'

export default async function AdminPagesPage() {
  const pages = await db.pages.findMany({
    orderBy: [{ slug: 'asc' }],
    select: { id: true, slug: true, title_uz: true, status: true },
  })

  const rows: PageRow[] = pages.map((p) => ({
    id: p.id,
    slug: p.slug ?? '',
    title: p.title_uz ?? null,
    status: p.status ?? 'draft',
  }))

  return (
    <div className="space-y-5">
      <PageHeader title="Sahifalar" description={`Jami ${rows.length} ta`}>
        <Button asChild size="sm">
          <Link href="/admin/pages/new">
            <Plus className="size-4" /> Yangi
          </Link>
        </Button>
      </PageHeader>
      <PagesTable data={rows} />
    </div>
  )
}

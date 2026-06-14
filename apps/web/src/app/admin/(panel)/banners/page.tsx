import Link from 'next/link'
import { db } from '@repo/db'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/admin/ui/page-header'
import { BannersTable, type BannerRow } from '@/components/admin/banners-table'

export const dynamic = 'force-dynamic'

export default async function AdminBannersPage() {
  const banners = await db.banners.findMany({
    orderBy: [{ sort: 'asc' }],
    select: { id: true, title_uz: true, image_public_id: true, link: true, sort: true, status: true },
  })

  const rows: BannerRow[] = banners.map((b) => ({
    id: b.id,
    title: b.title_uz ?? null,
    imageId: b.image_public_id ?? null,
    link: b.link ?? null,
    sort: b.sort ?? null,
    status: b.status,
  }))

  return (
    <div className="space-y-5">
      <PageHeader title="Bannerlar" description={`Jami ${rows.length} ta`}>
        <Button asChild size="sm">
          <Link href="/admin/banners/new">
            <Plus className="size-4" /> Yangi
          </Link>
        </Button>
      </PageHeader>
      <BannersTable data={rows} />
    </div>
  )
}

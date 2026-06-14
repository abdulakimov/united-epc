import Link from 'next/link'
import { db } from '@repo/db'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/components/admin/ui/page-header'
import { Button } from '@/components/ui/button'
import { BrandsTable, type BrandRow } from '@/components/admin/brands-table'

export const dynamic = 'force-dynamic'

export default async function AdminBrandsPage() {
  const brands = await db.brands.findMany({
    orderBy: [{ sort: 'asc' }, { name_uz: 'asc' }],
    select: {
      id: true,
      name_uz: true,
      slug: true,
      status: true,
      logo_public_id: true,
      website: true,
      _count: { select: { products: true } },
    },
  })

  const rows: BrandRow[] = brands.map((b) => ({
    id: b.id,
    name_uz: b.name_uz,
    slug: b.slug,
    status: b.status,
    logoId: b.logo_public_id ?? null,
    website: b.website ?? null,
    productCount: b._count.products,
  }))

  return (
    <div className="space-y-6">
      <PageHeader title="Brendlar" description={`Jami ${rows.length} ta`}>
        <Button asChild size="sm">
          <Link href="/admin/brands/new">
            <Plus className="size-4" /> Yangi
          </Link>
        </Button>
      </PageHeader>

      <BrandsTable data={rows} />
    </div>
  )
}

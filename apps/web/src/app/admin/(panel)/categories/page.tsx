import Link from 'next/link'
import { db } from '@repo/db'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/admin/ui/page-header'
import { CategoriesTable, type CategoryRow } from '@/components/admin/categories-table'

export const dynamic = 'force-dynamic'

export default async function AdminCategoriesPage() {
  const cats = await db.categories.findMany({
    orderBy: [{ sort: 'asc' }, { name_uz: 'asc' }],
    select: {
      id: true,
      name_uz: true,
      slug: true,
      status: true,
      image_public_id: true,
      categories: { select: { name_uz: true } },
      _count: { select: { products: true } },
    },
  })

  const rows: CategoryRow[] = cats.map((c) => ({
    id: c.id,
    name_uz: c.name_uz,
    slug: c.slug,
    status: c.status,
    imageId: c.image_public_id,
    parent: c.categories?.name_uz ?? null,
    productCount: c._count.products,
  }))

  return (
    <div className="space-y-5">
      <PageHeader title="Kategoriyalar" description={`Jami ${rows.length} ta`}>
        <Button asChild size="sm">
          <Link href="/admin/categories/new">
            <Plus className="size-4" /> Yangi
          </Link>
        </Button>
      </PageHeader>

      <CategoriesTable data={rows} />
    </div>
  )
}

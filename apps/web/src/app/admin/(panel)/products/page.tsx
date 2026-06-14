import Link from 'next/link'
import { db } from '@repo/db'
import { Plus, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/admin/ui/page-header'
import { Button } from '@/components/ui/button'
import { ProductsTable, type ProductRow } from '@/components/admin/products-table'

export const dynamic = 'force-dynamic'

export default async function AdminProductsPage() {
  const products = await db.products.findMany({
    orderBy: { date_updated: 'desc' },
    select: {
      id: true,
      name_uz: true,
      sku: true,
      status: true,
      is_featured: true,
      in_stock: true,
      price: true,
      price_on_request: true,
      currency: true,
      date_updated: true,
      categories: { select: { name_uz: true } },
      brands: { select: { name_uz: true } },
      products_images: { where: { is_primary: true }, take: 1, select: { cloudinary_public_id: true } },
    },
  })

  const rows: ProductRow[] = products.map((p) => ({
    id: p.id,
    name_uz: p.name_uz,
    sku: p.sku,
    status: p.status,
    is_featured: p.is_featured ?? false,
    in_stock: p.in_stock ?? false,
    price: p.price != null ? Number(p.price) : null,
    price_on_request: p.price_on_request ?? true,
    currency: p.currency,
    category: p.categories?.name_uz ?? null,
    brand: p.brands?.name_uz ?? null,
    imageId: p.products_images[0]?.cloudinary_public_id ?? null,
    updated: p.date_updated ? p.date_updated.toISOString() : null,
  }))

  return (
    <div className="space-y-6">
      <PageHeader title="Mahsulotlar" description={`Jami ${rows.length} ta mahsulot`}>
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

      <ProductsTable data={rows} />
    </div>
  )
}

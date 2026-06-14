import { notFound } from 'next/navigation'
import { db } from '@repo/db'
import { ProductForm, type ProductFormValues } from '@/components/admin/product-form'
import { getFormOptions } from '@/lib/admin-options'

export const dynamic = 'force-dynamic'

interface SpecRow { key_uz?: string; key_ru?: string; value_uz?: string; value_ru?: string }

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const [product, options] = await Promise.all([
    db.products.findUnique({
      where: { id },
      include: {
        products_images: { orderBy: [{ is_primary: 'desc' }, { sort: 'asc' }] },
      },
    }),
    getFormOptions(),
  ])

  if (!product) notFound()

  const specs = Array.isArray(product.specs) ? (product.specs as SpecRow[]) : []

  const initial: ProductFormValues = {
    id: product.id,
    name_uz: product.name_uz,
    name_ru: product.name_ru,
    slug: product.slug ?? '',
    description_uz: product.description_uz ?? '',
    description_ru: product.description_ru ?? '',
    category_id: product.category_id ?? '',
    brand_id: product.brand_id ?? '',
    sku: product.sku ?? '',
    price_on_request: product.price_on_request,
    price: product.price != null ? String(product.price) : '',
    currency: product.currency ?? 'UZS',
    in_stock: product.in_stock,
    is_featured: product.is_featured,
    status: (product.status as ProductFormValues['status']) ?? 'draft',
    seo_title_uz: product.seo_title_uz ?? '',
    seo_title_ru: product.seo_title_ru ?? '',
    seo_description_uz: product.seo_description_uz ?? '',
    seo_description_ru: product.seo_description_ru ?? '',
    specs: specs.map((s) => ({
      key_uz: s.key_uz ?? '', key_ru: s.key_ru ?? '',
      value_uz: s.value_uz ?? '', value_ru: s.value_ru ?? '',
    })),
    images: product.products_images.map((img) => ({
      cloudinary_public_id: img.cloudinary_public_id,
      url: img.url,
      width: img.width,
      height: img.height,
      is_primary: img.is_primary,
    })),
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-dark">Mahsulotni tahrirlash</h1>
      <ProductForm initial={initial} categories={options.categories} brands={options.brands} />
    </div>
  )
}

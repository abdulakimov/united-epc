import { ProductForm, type ProductFormValues } from '@/components/admin/product-form'
import { getFormOptions } from '@/lib/admin-options'

export const dynamic = 'force-dynamic'

const EMPTY: ProductFormValues = {
  name_uz: '', name_ru: '', slug: '', description_uz: '', description_ru: '',
  category_id: '', brand_id: '', sku: '', price_on_request: true, price: '',
  currency: 'UZS', in_stock: true, stock_quantity: '', is_featured: false, status: 'draft',
  seo_title_uz: '', seo_title_ru: '', seo_description_uz: '', seo_description_ru: '',
  specs: [], images: [],
}

export default async function NewProductPage() {
  const { categories, brands } = await getFormOptions()
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Yangi mahsulot</h1>
      <ProductForm initial={EMPTY} categories={categories} brands={brands} />
    </div>
  )
}

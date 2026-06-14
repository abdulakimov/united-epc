import { notFound } from 'next/navigation'
import { db } from '@repo/db'
import { BrandForm, type BrandFormValues } from '@/components/admin/brand-form'

export const dynamic = 'force-dynamic'

export default async function EditBrandPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const brand = await db.brands.findUnique({ where: { id } })
  if (!brand) notFound()

  const initial: BrandFormValues = {
    id: brand.id,
    name_uz: brand.name_uz, name_ru: brand.name_ru, slug: brand.slug ?? '',
    description_uz: brand.description_uz ?? '', description_ru: brand.description_ru ?? '',
    logo_public_id: brand.logo_public_id, logo_url: brand.logo_url,
    website: brand.website ?? '', show_in_menu: brand.show_in_menu,
    sort: brand.sort != null ? String(brand.sort) : '',
    status: (brand.status as BrandFormValues['status']) ?? 'published',
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Brendni tahrirlash</h1>
      <BrandForm initial={initial} />
    </div>
  )
}

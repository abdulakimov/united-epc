import { notFound } from 'next/navigation'
import { db } from '@repo/db'
import { CategoryForm, type CategoryFormValues } from '@/components/admin/category-form'

export const dynamic = 'force-dynamic'

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [cat, parents] = await Promise.all([
    db.categories.findUnique({ where: { id } }),
    db.categories.findMany({ orderBy: { name_uz: 'asc' }, select: { id: true, name_uz: true } }),
  ])
  if (!cat) notFound()

  const initial: CategoryFormValues = {
    id: cat.id,
    name_uz: cat.name_uz, name_ru: cat.name_ru, slug: cat.slug ?? '',
    description_uz: cat.description_uz ?? '', description_ru: cat.description_ru ?? '',
    image_public_id: cat.image_public_id, image_url: cat.image_url,
    icon: cat.icon ?? '',
    parent_id: cat.parent_id ?? '', show_in_menu: cat.show_in_menu,
    sort: cat.sort != null ? String(cat.sort) : '',
    status: (cat.status as CategoryFormValues['status']) ?? 'published',
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Kategoriyani tahrirlash</h1>
      <CategoryForm initial={initial} parents={parents.map((p) => ({ id: p.id, name: p.name_uz }))} />
    </div>
  )
}

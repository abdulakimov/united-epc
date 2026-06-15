import { db } from '@repo/db'
import { CategoryForm, type CategoryFormValues } from '@/components/admin/category-form'

export const dynamic = 'force-dynamic'

const EMPTY: CategoryFormValues = {
  name_uz: '', name_ru: '', slug: '', description_uz: '', description_ru: '',
  image_public_id: null, image_url: null, icon: '', parent_id: '', show_in_menu: true,
  sort: '', status: 'published',
}

export default async function NewCategoryPage() {
  const parents = await db.categories.findMany({ orderBy: { name_uz: 'asc' }, select: { id: true, name_uz: true } })
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Yangi kategoriya</h1>
      <CategoryForm initial={EMPTY} parents={parents.map((p) => ({ id: p.id, name: p.name_uz }))} />
    </div>
  )
}

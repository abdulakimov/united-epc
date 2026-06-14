import { ImportWizard } from '@/components/admin/import-wizard'
import { getFormOptions } from '@/lib/admin-options'

export const dynamic = 'force-dynamic'

export default async function AiImportPage() {
  const { categories, brands } = await getFormOptions()
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">AI mahsulot import</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">URL kiriting → AI ma'lumot va rasmlarni chiqaradi → ko'rib chiqing → saqlang</p>
      </div>
      <ImportWizard categories={categories} brands={brands} />
    </div>
  )
}

import { BrandForm, type BrandFormValues } from '@/components/admin/brand-form'

const EMPTY: BrandFormValues = {
  name_uz: '', name_ru: '', slug: '', description_uz: '', description_ru: '',
  logo_public_id: null, logo_url: null, website: '', show_in_menu: true,
  sort: '', status: 'published',
}

export default function NewBrandPage() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Yangi brend</h1>
      <BrandForm initial={EMPTY} />
    </div>
  )
}

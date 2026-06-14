import { PageForm, type PageFormValues } from '@/components/admin/page-form'

const EMPTY: PageFormValues = {
  slug: '', title_uz: '', title_ru: '', content_uz: '', content_ru: '',
  seo_title_uz: '', seo_title_ru: '', seo_desc_uz: '', seo_desc_ru: '', status: 'published',
}

export default function NewPagePage() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Yangi sahifa</h1>
      <PageForm initial={EMPTY} />
    </div>
  )
}

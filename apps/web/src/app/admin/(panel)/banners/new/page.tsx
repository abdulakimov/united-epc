import { BannerForm, type BannerFormValues } from '@/components/admin/banner-form'

const EMPTY: BannerFormValues = {
  title_uz: '', title_ru: '', subtitle_uz: '', subtitle_ru: '',
  image_public_id: null, image_url: null, link: '', button_text_uz: '', button_text_ru: '',
  sort: '', status: 'published',
}

export default function NewBannerPage() {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Yangi banner</h1>
      <BannerForm initial={EMPTY} />
    </div>
  )
}

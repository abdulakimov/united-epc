import { notFound } from 'next/navigation'
import { db } from '@repo/db'
import { BannerForm, type BannerFormValues } from '@/components/admin/banner-form'

export const dynamic = 'force-dynamic'

export default async function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const b = await db.banners.findUnique({ where: { id } })
  if (!b) notFound()
  const initial: BannerFormValues = {
    id: b.id,
    title_uz: b.title_uz ?? '', title_ru: b.title_ru ?? '',
    subtitle_uz: b.subtitle_uz ?? '', subtitle_ru: b.subtitle_ru ?? '',
    image_public_id: b.image_public_id, image_url: b.image_url,
    link: b.link ?? '', button_text_uz: b.button_text_uz ?? '', button_text_ru: b.button_text_ru ?? '',
    sort: b.sort != null ? String(b.sort) : '',
    status: (b.status as BannerFormValues['status']) ?? 'published',
  }
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Bannerni tahrirlash</h1>
      <BannerForm initial={initial} />
    </div>
  )
}

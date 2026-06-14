import { notFound } from 'next/navigation'
import { db } from '@repo/db'
import { PageForm, type PageFormValues } from '@/components/admin/page-form'

export const dynamic = 'force-dynamic'

export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const p = await db.pages.findUnique({ where: { id } })
  if (!p) notFound()
  const initial: PageFormValues = {
    id: p.id, slug: p.slug ?? '', title_uz: p.title_uz ?? '', title_ru: p.title_ru ?? '',
    content_uz: p.content_uz ?? '', content_ru: p.content_ru ?? '',
    seo_title_uz: p.seo_title_uz ?? '', seo_title_ru: p.seo_title_ru ?? '',
    seo_desc_uz: p.seo_desc_uz ?? '', seo_desc_ru: p.seo_desc_ru ?? '',
    status: (p.status as PageFormValues['status']) ?? 'published',
  }
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-foreground">Sahifani tahrirlash</h1>
      <PageForm initial={initial} />
    </div>
  )
}

'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useForm, FormProvider, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { BilingualField, TextField, ComboboxField } from '@/components/admin/form/fields'
import { FormActions } from '@/components/admin/form/form-actions'
import { UnsavedChangesGuard } from '@/components/admin/form/unsaved-guard'
import { useSubmitShortcut } from '@/components/admin/form/use-submit-shortcut'

const schema = z.object({
  slug: z.string().min(1, 'Slug majburiy').regex(/^[a-z0-9-]+$/, 'Faqat kichik harf, raqam va tire'),
  title_uz: z.string(),
  title_ru: z.string(),
  content_uz: z.string(),
  content_ru: z.string(),
  seo_title_uz: z.string(),
  seo_title_ru: z.string(),
  seo_desc_uz: z.string(),
  seo_desc_ru: z.string(),
  status: z.enum(['draft', 'published', 'archived']),
})

export interface PageFormValues {
  id?: string
  slug: string
  title_uz: string
  title_ru: string
  content_uz: string
  content_ru: string
  seo_title_uz: string
  seo_title_ru: string
  seo_desc_uz: string
  seo_desc_ru: string
  status: 'draft' | 'published' | 'archived'
}

type FormValues = Omit<PageFormValues, 'id'>

export function PageForm({ initial }: { initial: PageFormValues }) {
  const router = useRouter()
  const isEdit = Boolean(initial.id)
  const [serverError, setServerError] = React.useState('')
  const formRef = React.useRef<HTMLFormElement>(null)

  const { id: _id, ...defaults } = initial
  const methods = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
    defaultValues: defaults,
    mode: 'onBlur',
  })
  const {
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting },
  } = methods

  const triggerSubmit = React.useCallback(() => formRef.current?.requestSubmit(), [])
  useSubmitShortcut(triggerSubmit, !isSubmitting)

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    const payload = {
      ...(initial.id ? { id: initial.id } : {}),
      slug: v.slug,
      title_uz: v.title_uz || null,
      title_ru: v.title_ru || null,
      content_uz: v.content_uz || null,
      content_ru: v.content_ru || null,
      seo_title_uz: v.seo_title_uz || null,
      seo_title_ru: v.seo_title_ru || null,
      seo_desc_uz: v.seo_desc_uz || null,
      seo_desc_ru: v.seo_desc_ru || null,
      status: v.status,
    }
    try {
      const res = await fetch('/api/admin/pages', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const d = (await res.json().catch(() => ({}))) as { error?: string; code?: string }
      if (!res.ok) {
        setServerError(d.code === 'SLUG_CONFLICT' ? 'Bu slug band' : d.error ?? 'Xatolik')
        return
      }
      reset(v)
      toast.success(isEdit ? 'Saqlandi' : 'Sahifa yaratildi')
      router.push('/admin/pages')
      router.refresh()
    } catch {
      setServerError('Server xatoligi')
    }
  })

  return (
    <FormProvider {...methods}>
      <UnsavedChangesGuard when={isDirty && !isSubmitting} />
      <form ref={formRef} onSubmit={onSubmit} className="max-w-3xl space-y-5">
        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <div className="grid grid-cols-3 gap-3">
            <TextField name="slug" label="Slug" required placeholder="about" className="col-span-2" />
            <ComboboxField
              name="status"
              label="Status"
              searchable={false}
              allowClear={false}
              options={[
                { value: 'draft', label: 'Qoralama' },
                { value: 'published', label: 'Chop etilgan' },
                { value: 'archived', label: 'Arxiv' },
              ]}
            />
          </div>
          <BilingualField baseName="title" label="Sarlavha" />
          <BilingualField baseName="content" label="Kontent" multiline rows={8} />
          <BilingualField baseName="seo_title" label="SEO sarlavha" />
          <BilingualField baseName="seo_desc" label="SEO tavsif" multiline rows={2} />
        </div>

        <FormActions saving={isSubmitting} isDirty={isDirty} isEdit={isEdit} error={serverError} />
      </form>
    </FormProvider>
  )
}

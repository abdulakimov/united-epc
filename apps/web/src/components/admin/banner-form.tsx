'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useForm, FormProvider, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ImageUploader, type UploadedImg } from '@/components/admin/image-uploader'
import { BilingualField, TextField, ComboboxField } from '@/components/admin/form/fields'
import { FormActions } from '@/components/admin/form/form-actions'
import { UnsavedChangesGuard } from '@/components/admin/form/unsaved-guard'
import { useSubmitShortcut } from '@/components/admin/form/use-submit-shortcut'

const schema = z.object({
  title_uz: z.string(),
  title_ru: z.string(),
  subtitle_uz: z.string(),
  subtitle_ru: z.string(),
  image_public_id: z.string().nullable(),
  image_url: z.string().nullable(),
  link: z.string(),
  button_text_uz: z.string(),
  button_text_ru: z.string(),
  sort: z.string(),
  status: z.enum(['draft', 'published', 'archived']),
})

export interface BannerFormValues {
  id?: string
  title_uz: string
  title_ru: string
  subtitle_uz: string
  subtitle_ru: string
  image_public_id: string | null
  image_url: string | null
  link: string
  button_text_uz: string
  button_text_ru: string
  sort: string
  status: 'draft' | 'published' | 'archived'
}

type FormValues = Omit<BannerFormValues, 'id'>

export function BannerForm({ initial }: { initial: BannerFormValues }) {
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
    watch,
    setValue,
    reset,
    formState: { isDirty, isSubmitting },
  } = methods

  const imgPid = watch('image_public_id')
  const imgUrl = watch('image_url')
  const images: UploadedImg[] = imgPid && imgUrl ? [{ cloudinary_public_id: imgPid, url: imgUrl }] : []

  const triggerSubmit = React.useCallback(() => formRef.current?.requestSubmit(), [])
  useSubmitShortcut(triggerSubmit, !isSubmitting)

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    const payload = {
      ...(initial.id ? { id: initial.id } : {}),
      title_uz: v.title_uz || null,
      title_ru: v.title_ru || null,
      subtitle_uz: v.subtitle_uz || null,
      subtitle_ru: v.subtitle_ru || null,
      image_public_id: v.image_public_id,
      image_url: v.image_url,
      link: v.link || null,
      button_text_uz: v.button_text_uz || null,
      button_text_ru: v.button_text_ru || null,
      sort: v.sort ? Number(v.sort) : null,
      status: v.status,
    }
    try {
      const res = await fetch('/api/admin/banners', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const d = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setServerError(d.error ?? 'Xatolik')
        return
      }
      reset(v)
      toast.success(isEdit ? 'Saqlandi' : 'Banner yaratildi')
      router.push('/admin/banners')
      router.refresh()
    } catch {
      setServerError('Server xatoligi')
    }
  })

  return (
    <FormProvider {...methods}>
      <UnsavedChangesGuard when={isDirty && !isSubmitting} />
      <form ref={formRef} onSubmit={onSubmit} className="max-w-2xl space-y-5">
        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <ImageUploader
            value={images}
            onChange={(imgs) => {
              const img = imgs[0]
              setValue('image_public_id', img?.cloudinary_public_id ?? null, { shouldDirty: true })
              setValue('image_url', img?.url ?? null, { shouldDirty: true })
            }}
            folder="unitedepc/banners"
            multiple={false}
            label="Banner rasmi"
          />
          <BilingualField baseName="title" label="Sarlavha" />
          <BilingualField baseName="subtitle" label="Tagsarlavha" />
          <BilingualField baseName="button_text" label="Tugma matni" />
          <div className="grid grid-cols-3 gap-3">
            <TextField name="link" label="Havola (link)" placeholder="/catalog" className="col-span-1" />
            <TextField name="sort" label="Tartib" type="number" inputMode="numeric" />
            <ComboboxField
              name="status"
              label="Status"
              searchable={false}
              allowClear={false}
              options={[
                { value: 'published', label: 'Chop etilgan' },
                { value: 'draft', label: 'Qoralama' },
                { value: 'archived', label: 'Arxiv' },
              ]}
            />
          </div>
        </div>

        <FormActions saving={isSubmitting} isDirty={isDirty} isEdit={isEdit} error={serverError} />
      </form>
    </FormProvider>
  )
}

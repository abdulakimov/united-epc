'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useForm, FormProvider, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ImageUploader, type UploadedImg } from '@/components/admin/image-uploader'
import { BilingualField, TextField, ComboboxField, CheckboxField } from '@/components/admin/form/fields'
import { FormActions } from '@/components/admin/form/form-actions'
import { UnsavedChangesGuard } from '@/components/admin/form/unsaved-guard'
import { useSubmitShortcut } from '@/components/admin/form/use-submit-shortcut'

const schema = z.object({
  name_uz: z.string().min(1, 'Nom (UZ) majburiy').max(255),
  name_ru: z.string().min(1, 'Nom (RU) majburiy').max(255),
  slug: z.string().min(1, 'Slug majburiy').regex(/^[a-z0-9-]+$/, 'Faqat kichik harf, raqam va tire'),
  description_uz: z.string(),
  description_ru: z.string(),
  logo_public_id: z.string().nullable(),
  logo_url: z.string().nullable(),
  website: z.string().refine((v) => v === '' || /^https?:\/\/.+/.test(v), 'https:// bilan boshlanishi kerak'),
  show_in_menu: z.boolean(),
  sort: z.string(),
  status: z.enum(['draft', 'published', 'archived']),
})

export interface BrandFormValues {
  id?: string
  name_uz: string
  name_ru: string
  slug: string
  description_uz: string
  description_ru: string
  logo_public_id: string | null
  logo_url: string | null
  website: string
  show_in_menu: boolean
  sort: string
  status: 'draft' | 'published' | 'archived'
}

type FormValues = Omit<BrandFormValues, 'id'>

function slugify(s: string): string {
  return s.toLowerCase().replace(/[ʻʼ'`]/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-')
}

export function BrandForm({ initial }: { initial: BrandFormValues }) {
  const router = useRouter()
  const isEdit = Boolean(initial.id)
  const [serverError, setServerError] = React.useState('')
  const slugTouched = React.useRef(isEdit)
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

  const nameUz = watch('name_uz')
  React.useEffect(() => {
    if (!isEdit && !slugTouched.current) setValue('slug', slugify(nameUz || ''), { shouldDirty: true })
  }, [nameUz, isEdit, setValue])

  const logoPid = watch('logo_public_id')
  const logoUrl = watch('logo_url')
  const images: UploadedImg[] = logoPid && logoUrl ? [{ cloudinary_public_id: logoPid, url: logoUrl }] : []

  const triggerSubmit = React.useCallback(() => formRef.current?.requestSubmit(), [])
  useSubmitShortcut(triggerSubmit, !isSubmitting)

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    const payload = {
      ...(initial.id ? { id: initial.id } : {}),
      name_uz: v.name_uz,
      name_ru: v.name_ru,
      slug: v.slug,
      description_uz: v.description_uz || null,
      description_ru: v.description_ru || null,
      logo_public_id: v.logo_public_id,
      logo_url: v.logo_url,
      website: v.website || null,
      show_in_menu: v.show_in_menu,
      sort: v.sort ? Number(v.sort) : null,
      status: v.status,
    }
    try {
      const res = await fetch('/api/admin/brands', {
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
      toast.success(isEdit ? 'Saqlandi' : 'Brend yaratildi')
      router.push('/admin/brands')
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
          <BilingualField baseName="name" label="Nomi" required />
          <div className="grid grid-cols-2 gap-3">
            <TextField name="slug" label="Slug" required onChangeValue={() => { slugTouched.current = true }} />
            <TextField name="website" label="Veb-sayt" type="url" placeholder="https://..." />
          </div>
          <BilingualField baseName="description" label="Tavsif" multiline rows={3} />
          <div className="grid grid-cols-3 gap-3">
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
            <TextField name="sort" label="Tartib" type="number" inputMode="numeric" />
            <div className="flex items-end pb-2">
              <CheckboxField name="show_in_menu" label="Menyuda ko'rsatish" />
            </div>
          </div>
          <ImageUploader
            value={images}
            onChange={(imgs) => {
              const img = imgs[0]
              setValue('logo_public_id', img?.cloudinary_public_id ?? null, { shouldDirty: true })
              setValue('logo_url', img?.url ?? null, { shouldDirty: true })
            }}
            folder="unitedepc/brands"
            multiple={false}
            label="Logo"
          />
        </div>

        <FormActions saving={isSubmitting} isDirty={isDirty} isEdit={isEdit} error={serverError} />
      </form>
    </FormProvider>
  )
}

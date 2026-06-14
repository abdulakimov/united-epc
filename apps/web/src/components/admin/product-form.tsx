'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useFieldArray, FormProvider, Controller, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Trash2, Plus } from 'lucide-react'
import { ImageUploader, type UploadedImg } from '@/components/admin/image-uploader'
import { createProduct, updateProduct } from '@/lib/actions/products'
import { BilingualField, TextField, ComboboxField, CheckboxField } from '@/components/admin/form/fields'
import { FormActions } from '@/components/admin/form/form-actions'
import { UnsavedChangesGuard } from '@/components/admin/form/unsaved-guard'
import { useSubmitShortcut } from '@/components/admin/form/use-submit-shortcut'
import { cn } from '@/lib/utils'

const productFormSchema = z
  .object({
    name_uz: z.string().min(1, 'Nom (UZ) majburiy').max(500),
    name_ru: z.string().min(1, 'Nom (RU) majburiy').max(500),
    slug: z
      .string()
      .min(1, 'Slug majburiy')
      .max(500)
      .regex(/^[a-z0-9-]+$/, 'Faqat kichik harf, raqam va tire'),
    description_uz: z.string(),
    description_ru: z.string(),
    category_id: z.string(),
    brand_id: z.string(),
    sku: z.string().max(100),
    price_on_request: z.boolean(),
    price: z.string(),
    currency: z.string(),
    in_stock: z.boolean(),
    stock_quantity: z.string(),
    is_featured: z.boolean(),
    status: z.enum(['draft', 'published', 'archived']),
    seo_title_uz: z.string(),
    seo_title_ru: z.string(),
    seo_description_uz: z.string(),
    seo_description_ru: z.string(),
    specs: z.array(
      z.object({
        key_uz: z.string(),
        key_ru: z.string(),
        value_uz: z.string(),
        value_ru: z.string(),
      }),
    ),
    images: z.array(
      z.object({
        cloudinary_public_id: z.string(),
        url: z.string(),
        width: z.number().nullable().optional(),
        height: z.number().nullable().optional(),
        is_primary: z.boolean().optional(),
      }),
    ),
  })
  .refine((v) => v.price_on_request || v.price === '' || Number(v.price) >= 0, {
    path: ['price'],
    message: "Narx 0 dan katta raqam bo'lishi kerak",
  })

export interface ProductFormValues {
  id?: string
  name_uz: string
  name_ru: string
  slug: string
  description_uz: string
  description_ru: string
  category_id: string
  brand_id: string
  sku: string
  price_on_request: boolean
  price: string
  currency: string
  in_stock: boolean
  stock_quantity: string
  is_featured: boolean
  status: 'draft' | 'published' | 'archived'
  seo_title_uz: string
  seo_title_ru: string
  seo_description_uz: string
  seo_description_ru: string
  specs: { key_uz: string; key_ru: string; value_uz: string; value_ru: string }[]
  images: UploadedImg[]
}

type FormValues = Omit<ProductFormValues, 'id'>

interface Option {
  id: string
  name: string
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ʻʼ'`]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

const card = 'rounded-xl border border-border bg-card p-5'

export function ProductForm({
  initial,
  categories,
  brands,
}: {
  initial: ProductFormValues
  categories: Option[]
  brands: Option[]
}) {
  const router = useRouter()
  const isEdit = Boolean(initial.id)
  const [serverError, setServerError] = React.useState('')
  const slugTouched = React.useRef(isEdit)
  const formRef = React.useRef<HTMLFormElement>(null)

  const { id: _id, ...defaults } = initial

  const methods = useForm<FormValues>({
    resolver: zodResolver(productFormSchema) as Resolver<FormValues>,
    defaultValues: defaults,
    mode: 'onBlur',
  })
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { isDirty, isSubmitting },
  } = methods

  const { fields: specFields, append, remove } = useFieldArray({ control, name: 'specs' })

  // Slug auto-fill from name (UZ) for new products until the user edits slug.
  const nameUz = watch('name_uz')
  React.useEffect(() => {
    if (!isEdit && !slugTouched.current) {
      setValue('slug', slugify(nameUz || ''), { shouldDirty: true })
    }
  }, [nameUz, isEdit, setValue])

  const priceOnRequest = watch('price_on_request')

  const triggerSubmit = React.useCallback(() => formRef.current?.requestSubmit(), [])
  useSubmitShortcut(triggerSubmit, !isSubmitting)

  const onSubmit = handleSubmit(async (values) => {
    setServerError('')
    const payload = {
      name_uz: values.name_uz,
      name_ru: values.name_ru,
      slug: values.slug,
      description_uz: values.description_uz || null,
      description_ru: values.description_ru || null,
      category_id: values.category_id || null,
      brand_id: values.brand_id || null,
      sku: values.sku || null,
      price_on_request: values.price_on_request,
      price: values.price_on_request || !values.price ? null : Number(values.price),
      currency: values.currency || 'UZS',
      in_stock: values.in_stock,
      stock_quantity: values.stock_quantity !== '' ? Number(values.stock_quantity) : null,
      is_featured: values.is_featured,
      status: values.status,
      seo_title_uz: values.seo_title_uz || null,
      seo_title_ru: values.seo_title_ru || null,
      seo_description_uz: values.seo_description_uz || null,
      seo_description_ru: values.seo_description_ru || null,
      specs: values.specs.filter((s) => s.key_uz || s.value_uz),
      images: values.images.map((img, i) => ({
        cloudinary_public_id: img.cloudinary_public_id,
        url: img.url,
        width: img.width ?? null,
        height: img.height ?? null,
        is_primary: img.is_primary ?? i === 0,
        sort: i,
      })),
    }

    const res = isEdit ? await updateProduct(initial.id as string, payload) : await createProduct(payload)
    if (!res.ok) {
      setServerError(res.code === 'SLUG_CONFLICT' ? 'Bu slug band, boshqa kiriting' : res.error)
      return
    }
    reset(values) // clear dirty so the guard lets us navigate
    toast.success(isEdit ? 'Saqlandi' : 'Mahsulot yaratildi')
    router.push('/admin/products')
    router.refresh()
  })

  return (
    <FormProvider {...methods}>
      <UnsavedChangesGuard when={isDirty && !isSubmitting} />
      <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-3">
          <div className={cn(card, 'space-y-4 lg:col-span-2')}>
            <p className="text-sm font-semibold text-foreground">Asosiy ma'lumotlar</p>
            <BilingualField baseName="name" label="Nomi" required />
            <div className="grid grid-cols-2 gap-3">
              <TextField
                name="slug"
                label="Slug"
                required
                onChangeValue={() => {
                  slugTouched.current = true
                }}
              />
              <TextField name="sku" label="SKU / Artikul" />
            </div>
            <BilingualField baseName="description" label="Tavsif" multiline rows={4} />
          </div>

          <div className={cn(card, 'space-y-4')}>
            <p className="text-sm font-semibold text-foreground">Holat</p>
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
            <ComboboxField
              name="category_id"
              label="Kategoriya"
              placeholder="— Tanlang —"
              searchPlaceholder="Kategoriya qidirish…"
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
            <ComboboxField
              name="brand_id"
              label="Brend"
              placeholder="— Tanlang —"
              searchPlaceholder="Brend qidirish…"
              options={brands.map((b) => ({ value: b.id, label: b.name }))}
            />
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center gap-3">
                <CheckboxField name="in_stock" label="Mavjud (in stock)" />
              </div>
              <TextField name="stock_quantity" label="Ombordagi soni" type="number" inputMode="numeric" placeholder="0" />
              <CheckboxField name="is_featured" label="Tavsiya etilgan" />
              <CheckboxField name="price_on_request" label="Narx so'rov asosida" />
            </div>
            {!priceOnRequest && (
              <div className="grid grid-cols-3 gap-2">
                <TextField name="price" label="Narx" type="number" inputMode="decimal" className="col-span-2" />
                <TextField name="currency" label="Valyuta" />
              </div>
            )}
          </div>
        </div>

        <div className={card}>
          <Controller
            control={control}
            name="images"
            render={({ field }) => (
              <ImageUploader
                value={field.value as UploadedImg[]}
                onChange={field.onChange}
                folder="unitedepc/products"
                multiple
                label="Rasmlar (gallereya)"
              />
            )}
          />
        </div>

        <div className={card}>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">Texnik xususiyatlar</p>
            <button
              type="button"
              onClick={() => append({ key_uz: '', key_ru: '', value_uz: '', value_ru: '' })}
              className="flex items-center gap-1 rounded-lg border border-input px-2.5 py-1 text-xs font-medium text-muted-foreground hover:border-brand hover:text-brand"
            >
              <Plus className="size-3.5" /> Qo'shish
            </button>
          </div>
          {specFields.length === 0 ? (
            <p className="py-3 text-center text-xs text-muted-foreground">Xususiyatlar yo'q</p>
          ) : (
            <div className="space-y-2">
              {specFields.map((spec, i) => (
                <div key={spec.id} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2">
                  {(['key_uz', 'key_ru', 'value_uz', 'value_ru'] as const).map((fieldKey) => (
                    <input
                      key={fieldKey}
                      className="h-9 rounded-lg border border-input bg-transparent px-2 text-xs text-foreground outline-none focus:border-brand"
                      placeholder={fieldKey}
                      {...methods.register(`specs.${i}.${fieldKey}` as const)}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={card}>
          <p className="mb-3 text-sm font-semibold text-foreground">SEO</p>
          <div className="space-y-3">
            <BilingualField baseName="seo_title" label="SEO sarlavha" />
            <BilingualField baseName="seo_description" label="SEO tavsif" multiline rows={2} />
          </div>
        </div>

        <FormActions saving={isSubmitting} isDirty={isDirty} isEdit={isEdit} error={serverError} />
      </form>
    </FormProvider>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ImageUploader, type UploadedImg } from '@/components/admin/image-uploader'
import { Trash2, Plus } from 'lucide-react'
import { createProduct, updateProduct } from '@/lib/actions/products'
import { Combobox } from '@/components/admin/ui/combobox'
import { Checkbox } from '@/components/ui/checkbox'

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
  is_featured: boolean
  status: 'draft' | 'published' | 'archived'
  seo_title_uz: string
  seo_title_ru: string
  seo_description_uz: string
  seo_description_ru: string
  specs: { key_uz: string; key_ru: string; value_uz: string; value_ru: string }[]
  images: UploadedImg[]
}

interface Option { id: string; name: string }

const input =
  'h-10 w-full rounded-lg border border-input px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const labelCls = 'mb-1 block text-xs font-medium text-muted-foreground'

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ʻʼ'`]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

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
  const [f, setF] = useState<ProductFormValues>(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const isEdit = Boolean(initial.id)

  function set<K extends keyof ProductFormValues>(k: K, v: ProductFormValues[K]) {
    setF((p) => ({ ...p, [k]: v }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      ...(f.id ? { id: f.id } : {}),
      name_uz: f.name_uz,
      name_ru: f.name_ru,
      slug: f.slug,
      description_uz: f.description_uz || null,
      description_ru: f.description_ru || null,
      category_id: f.category_id || null,
      brand_id: f.brand_id || null,
      sku: f.sku || null,
      price_on_request: f.price_on_request,
      price: f.price_on_request || !f.price ? null : Number(f.price),
      currency: f.currency || 'UZS',
      in_stock: f.in_stock,
      is_featured: f.is_featured,
      status: f.status,
      seo_title_uz: f.seo_title_uz || null,
      seo_title_ru: f.seo_title_ru || null,
      seo_description_uz: f.seo_description_uz || null,
      seo_description_ru: f.seo_description_ru || null,
      specs: f.specs.filter((s) => s.key_uz || s.value_uz),
      images: f.images.map((img, i) => ({
        cloudinary_public_id: img.cloudinary_public_id,
        url: img.url,
        width: img.width ?? null,
        height: img.height ?? null,
        is_primary: img.is_primary ?? i === 0,
        sort: i,
      })),
    }

    try {
      const res = isEdit ? await updateProduct(f.id as string, payload) : await createProduct(payload)
      if (!res.ok) {
        setError(res.code === 'SLUG_CONFLICT' ? 'Bu slug band, boshqa kiriting' : res.error)
        setSaving(false)
        return
      }
      toast.success(isEdit ? 'Saqlandi' : 'Mahsulot yaratildi')
      router.push('/admin/products')
      router.refresh()
    } catch {
      setError('Server xatoligi')
      setSaving(false)
    }
  }

  const card = 'rounded-xl border border-border bg-card p-5'

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && <div className="rounded-lg bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className={`${card} space-y-4 lg:col-span-2`}>
          <p className="text-sm font-semibold text-foreground">Asosiy ma'lumotlar</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Nomi (UZ) *</label>
              <input
                className={input}
                value={f.name_uz}
                onChange={(e) => {
                  const v = e.target.value
                  setF((p) => ({ ...p, name_uz: v, slug: (!isEdit && !slugTouched) ? slugify(v) : p.slug }))
                }}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Nomi (RU) *</label>
              <input className={input} value={f.name_ru} onChange={(e) => set('name_ru', e.target.value)} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Slug *</label>
              <input className={input} value={f.slug} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value) }} required />
            </div>
            <div>
              <label className={labelCls}>SKU / Artikul</label>
              <input className={input} value={f.sku} onChange={(e) => set('sku', e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tavsif (UZ)</label>
              <textarea className={`${input} h-24 py-2`} value={f.description_uz} onChange={(e) => set('description_uz', e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Tavsif (RU)</label>
              <textarea className={`${input} h-24 py-2`} value={f.description_ru} onChange={(e) => set('description_ru', e.target.value)} />
            </div>
          </div>
        </div>

        <div className={`${card} space-y-4`}>
          <p className="text-sm font-semibold text-foreground">Holat</p>
          <div>
            <label className={labelCls}>Status</label>
            <Combobox
              value={f.status}
              onChange={(v) => set('status', v as ProductFormValues['status'])}
              searchable={false}
              allowClear={false}
              options={[
                { value: 'draft', label: 'Qoralama' },
                { value: 'published', label: 'Chop etilgan' },
                { value: 'archived', label: 'Arxiv' },
              ]}
            />
          </div>
          <div>
            <label className={labelCls}>Kategoriya</label>
            <Combobox
              value={f.category_id}
              onChange={(v) => set('category_id', v)}
              placeholder="— Tanlang —"
              searchPlaceholder="Kategoriya qidirish…"
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
          </div>
          <div>
            <label className={labelCls}>Brend</label>
            <Combobox
              value={f.brand_id}
              onChange={(v) => set('brand_id', v)}
              placeholder="— Tanlang —"
              searchPlaceholder="Brend qidirish…"
              options={brands.map((b) => ({ value: b.id, label: b.name }))}
            />
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <label className="flex items-center gap-2 text-sm text-foreground">
              <Checkbox checked={f.in_stock} onCheckedChange={(v) => set('in_stock', v === true)} /> Mavjud (in stock)
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <Checkbox checked={f.is_featured} onCheckedChange={(v) => set('is_featured', v === true)} /> Tavsiya etilgan
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <Checkbox checked={f.price_on_request} onCheckedChange={(v) => set('price_on_request', v === true)} /> Narx so'rov asosida
            </label>
          </div>
          {!f.price_on_request && (
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className={labelCls}>Narx</label>
                <input className={input} type="number" value={f.price} onChange={(e) => set('price', e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Valyuta</label>
                <input className={input} value={f.currency} onChange={(e) => set('currency', e.target.value)} />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={card}>
        <ImageUploader value={f.images} onChange={(imgs) => set('images', imgs)} folder="unitedepc/products" multiple label="Rasmlar (gallereya)" />
      </div>

      <div className={card}>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Texnik xususiyatlar</p>
          <button type="button" onClick={() => set('specs', [...f.specs, { key_uz: '', key_ru: '', value_uz: '', value_ru: '' }])}
            className="flex items-center gap-1 rounded-lg border border-input px-2.5 py-1 text-xs font-medium text-muted-foreground hover:border-brand hover:text-brand">
            <Plus className="size-3.5" /> Qo'shish
          </button>
        </div>
        {f.specs.length === 0 ? (
          <p className="py-3 text-center text-xs text-muted-foreground">Xususiyatlar yo'q</p>
        ) : (
          <div className="space-y-2">
            {f.specs.map((spec, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2">
                {(['key_uz', 'key_ru', 'value_uz', 'value_ru'] as const).map((field) => (
                  <input key={field} className="h-9 rounded-lg border border-input px-2 text-xs outline-none focus:border-brand"
                    placeholder={field}
                    value={spec[field]}
                    onChange={(e) => set('specs', f.specs.map((s, idx) => idx === i ? { ...s, [field]: e.target.value } : s))} />
                ))}
                <button type="button" onClick={() => set('specs', f.specs.filter((_, idx) => idx !== i))}
                  className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={card}>
        <p className="mb-3 text-sm font-semibold text-foreground">SEO</p>
        <div className="grid grid-cols-2 gap-3">
          <input className={input} placeholder="SEO title UZ" value={f.seo_title_uz} onChange={(e) => set('seo_title_uz', e.target.value)} />
          <input className={input} placeholder="SEO title RU" value={f.seo_title_ru} onChange={(e) => set('seo_title_ru', e.target.value)} />
          <textarea className={`${input} h-16 py-2`} placeholder="SEO description UZ" value={f.seo_description_uz} onChange={(e) => set('seo_description_uz', e.target.value)} />
          <textarea className={`${input} h-16 py-2`} placeholder="SEO description RU" value={f.seo_description_ru} onChange={(e) => set('seo_description_ru', e.target.value)} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          Bekor qilish
        </button>
        <button type="submit" disabled={saving}
          className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60">
          {saving ? 'Saqlanmoqda...' : isEdit ? 'Saqlash' : 'Yaratish'}
        </button>
      </div>
    </form>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ImageUploader, type UploadedImg } from '@/components/admin/image-uploader'
import { Combobox } from '@/components/admin/ui/combobox'
import { Checkbox } from '@/components/ui/checkbox'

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

const input = 'h-10 w-full rounded-lg border border-input px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const labelCls = 'mb-1 block text-xs font-medium text-muted-foreground'

function slugify(s: string): string {
  return s.toLowerCase().replace(/[ʻʼ'`]/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-')
}

export function BrandForm({ initial }: { initial: BrandFormValues }) {
  const router = useRouter()
  const [f, setF] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const isEdit = Boolean(initial.id)

  function set<K extends keyof BrandFormValues>(k: K, v: BrandFormValues[K]) {
    setF((p) => ({ ...p, [k]: v }))
  }

  const images: UploadedImg[] = f.logo_public_id && f.logo_url
    ? [{ cloudinary_public_id: f.logo_public_id, url: f.logo_url }]
    : []

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const payload = {
      ...(f.id ? { id: f.id } : {}),
      name_uz: f.name_uz, name_ru: f.name_ru, slug: f.slug,
      description_uz: f.description_uz || null, description_ru: f.description_ru || null,
      logo_public_id: f.logo_public_id, logo_url: f.logo_url,
      website: f.website || null,
      show_in_menu: f.show_in_menu,
      sort: f.sort ? Number(f.sort) : null,
      status: f.status,
    }
    try {
      const res = await fetch('/api/admin/brands', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const d = (await res.json()) as { error?: string; code?: string }
      if (!res.ok) { setError(d.code === 'SLUG_CONFLICT' ? 'Bu slug band' : d.error ?? 'Xatolik'); setSaving(false); return }
      router.push('/admin/brands')
      router.refresh()
    } catch { setError('Server xatoligi'); setSaving(false) }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-5">
      {error && <div className="rounded-lg bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>}
      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Nomi (UZ) *</label>
            <input className={input} value={f.name_uz} required
              onChange={(e) => { const v = e.target.value; setF((p) => ({ ...p, name_uz: v, slug: (!isEdit && !slugTouched) ? slugify(v) : p.slug })) }} />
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
            <label className={labelCls}>Veb-sayt</label>
            <input className={input} type="url" value={f.website} onChange={(e) => set('website', e.target.value)} placeholder="https://..." />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Tavsif (UZ)</label>
            <textarea className={`${input} h-20 py-2`} value={f.description_uz} onChange={(e) => set('description_uz', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Tavsif (RU)</label>
            <textarea className={`${input} h-20 py-2`} value={f.description_ru} onChange={(e) => set('description_ru', e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className={labelCls}>Status</label>
            <Combobox
              value={f.status}
              onChange={(v) => set('status', v as BrandFormValues['status'])}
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
            <label className={labelCls}>Tartib</label>
            <input className={input} type="number" value={f.sort} onChange={(e) => set('sort', e.target.value)} />
          </div>
          <label className="mt-6 flex items-center gap-2 text-sm text-foreground">
            <Checkbox checked={f.show_in_menu} onCheckedChange={(v) => set('show_in_menu', v === true)} /> Menyuda ko'rsatish
          </label>
        </div>
        <ImageUploader
          value={images}
          onChange={(imgs) => { const img = imgs[0]; setF((p) => ({ ...p, logo_public_id: img?.cloudinary_public_id ?? null, logo_url: img?.url ?? null })) }}
          folder="unitedepc/brands"
          multiple={false}
          label="Logo"
        />
      </div>
      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground">Bekor qilish</button>
        <button type="submit" disabled={saving} className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60">
          {saving ? 'Saqlanmoqda...' : isEdit ? 'Saqlash' : 'Yaratish'}
        </button>
      </div>
    </form>
  )
}

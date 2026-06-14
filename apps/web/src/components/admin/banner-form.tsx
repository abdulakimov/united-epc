'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ImageUploader, type UploadedImg } from '@/components/admin/image-uploader'
import { Combobox } from '@/components/admin/ui/combobox'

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

const input = 'h-10 w-full rounded-lg border border-input px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const labelCls = 'mb-1 block text-xs font-medium text-muted-foreground'

export function BannerForm({ initial }: { initial: BannerFormValues }) {
  const router = useRouter()
  const [f, setF] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const isEdit = Boolean(initial.id)

  function set<K extends keyof BannerFormValues>(k: K, v: BannerFormValues[K]) { setF((p) => ({ ...p, [k]: v })) }

  const images: UploadedImg[] = f.image_public_id && f.image_url ? [{ cloudinary_public_id: f.image_public_id, url: f.image_url }] : []

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError('')
    const payload = {
      ...(f.id ? { id: f.id } : {}),
      title_uz: f.title_uz || null, title_ru: f.title_ru || null,
      subtitle_uz: f.subtitle_uz || null, subtitle_ru: f.subtitle_ru || null,
      image_public_id: f.image_public_id, image_url: f.image_url,
      link: f.link || null, button_text_uz: f.button_text_uz || null, button_text_ru: f.button_text_ru || null,
      sort: f.sort ? Number(f.sort) : null, status: f.status,
    }
    try {
      const res = await fetch('/api/admin/banners', { method: isEdit ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const d = (await res.json()) as { error?: string }
      if (!res.ok) { setError(d.error ?? 'Xatolik'); setSaving(false); return }
      router.push('/admin/banners'); router.refresh()
    } catch { setError('Server xatoligi'); setSaving(false) }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-5">
      {error && <div className="rounded-lg bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>}
      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <ImageUploader value={images} folder="unitedepc/banners" multiple={false} label="Banner rasmi"
          onChange={(imgs) => { const img = imgs[0]; setF((p) => ({ ...p, image_public_id: img?.cloudinary_public_id ?? null, image_url: img?.url ?? null })) }} />
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls}>Sarlavha (UZ)</label><input className={input} value={f.title_uz} onChange={(e) => set('title_uz', e.target.value)} /></div>
          <div><label className={labelCls}>Sarlavha (RU)</label><input className={input} value={f.title_ru} onChange={(e) => set('title_ru', e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls}>Tagsarlavha (UZ)</label><input className={input} value={f.subtitle_uz} onChange={(e) => set('subtitle_uz', e.target.value)} /></div>
          <div><label className={labelCls}>Tagsarlavha (RU)</label><input className={input} value={f.subtitle_ru} onChange={(e) => set('subtitle_ru', e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls}>Tugma matni (UZ)</label><input className={input} value={f.button_text_uz} onChange={(e) => set('button_text_uz', e.target.value)} /></div>
          <div><label className={labelCls}>Tugma matni (RU)</label><input className={input} value={f.button_text_ru} onChange={(e) => set('button_text_ru', e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-1"><label className={labelCls}>Havola (link)</label><input className={input} value={f.link} onChange={(e) => set('link', e.target.value)} placeholder="/catalog" /></div>
          <div><label className={labelCls}>Tartib</label><input className={input} type="number" value={f.sort} onChange={(e) => set('sort', e.target.value)} /></div>
          <div><label className={labelCls}>Status</label>
            <Combobox value={f.status} onChange={(v) => set('status', v as BannerFormValues['status'])} searchable={false} allowClear={false} options={[{ value: 'published', label: 'Chop etilgan' }, { value: 'draft', label: 'Qoralama' }, { value: 'archived', label: 'Arxiv' }]} />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground">Bekor qilish</button>
        <button type="submit" disabled={saving} className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60">{saving ? 'Saqlanmoqda...' : isEdit ? 'Saqlash' : 'Yaratish'}</button>
      </div>
    </form>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Combobox } from '@/components/admin/ui/combobox'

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

const input = 'h-10 w-full rounded-lg border border-input px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const labelCls = 'mb-1 block text-xs font-medium text-muted-foreground'

export function PageForm({ initial }: { initial: PageFormValues }) {
  const router = useRouter()
  const [f, setF] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const isEdit = Boolean(initial.id)
  function set<K extends keyof PageFormValues>(k: K, v: PageFormValues[K]) { setF((p) => ({ ...p, [k]: v })) }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError('')
    const payload = {
      ...(f.id ? { id: f.id } : {}),
      slug: f.slug, title_uz: f.title_uz || null, title_ru: f.title_ru || null,
      content_uz: f.content_uz || null, content_ru: f.content_ru || null,
      seo_title_uz: f.seo_title_uz || null, seo_title_ru: f.seo_title_ru || null,
      seo_desc_uz: f.seo_desc_uz || null, seo_desc_ru: f.seo_desc_ru || null,
      status: f.status,
    }
    try {
      const res = await fetch('/api/admin/pages', { method: isEdit ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const d = (await res.json()) as { error?: string; code?: string }
      if (!res.ok) { setError(d.code === 'SLUG_CONFLICT' ? 'Bu slug band' : d.error ?? 'Xatolik'); setSaving(false); return }
      router.push('/admin/pages'); router.refresh()
    } catch { setError('Server xatoligi'); setSaving(false) }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-5">
      {error && <div className="rounded-lg bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>}
      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2"><label className={labelCls}>Slug *</label><input className={input} value={f.slug} onChange={(e) => set('slug', e.target.value)} required placeholder="about" /></div>
          <div><label className={labelCls}>Status</label>
            <Combobox
              value={f.status}
              onChange={(v) => set('status', v as PageFormValues['status'])}
              searchable={false}
              allowClear={false}
              options={[
                { value: 'draft', label: 'Qoralama' },
                { value: 'published', label: 'Chop etilgan' },
                { value: 'archived', label: 'Arxiv' },
              ]}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls}>Sarlavha (UZ)</label><input className={input} value={f.title_uz} onChange={(e) => set('title_uz', e.target.value)} /></div>
          <div><label className={labelCls}>Sarlavha (RU)</label><input className={input} value={f.title_ru} onChange={(e) => set('title_ru', e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls}>Kontent (UZ)</label><textarea className={`${input} h-40 py-2`} value={f.content_uz} onChange={(e) => set('content_uz', e.target.value)} /></div>
          <div><label className={labelCls}>Kontent (RU)</label><textarea className={`${input} h-40 py-2`} value={f.content_ru} onChange={(e) => set('content_ru', e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input className={input} placeholder="SEO title UZ" value={f.seo_title_uz} onChange={(e) => set('seo_title_uz', e.target.value)} />
          <input className={input} placeholder="SEO title RU" value={f.seo_title_ru} onChange={(e) => set('seo_title_ru', e.target.value)} />
          <textarea className={`${input} h-16 py-2`} placeholder="SEO desc UZ" value={f.seo_desc_uz} onChange={(e) => set('seo_desc_uz', e.target.value)} />
          <textarea className={`${input} h-16 py-2`} placeholder="SEO desc RU" value={f.seo_desc_ru} onChange={(e) => set('seo_desc_ru', e.target.value)} />
        </div>
      </div>
      <div className="flex items-center justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground">Bekor qilish</button>
        <button type="submit" disabled={saving} className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60">{saving ? 'Saqlanmoqda...' : isEdit ? 'Saqlash' : 'Yaratish'}</button>
      </div>
    </form>
  )
}

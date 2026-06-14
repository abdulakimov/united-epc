'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export interface SettingsValues {
  phone: string
  phone_secondary: string
  email: string
  address_uz: string
  address_ru: string
  telegram: string
  instagram: string
  working_hours_uz: string
  working_hours_ru: string
  about_short_uz: string
  about_short_ru: string
}

const input = 'h-10 w-full rounded-lg border border-input px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const labelCls = 'mb-1 block text-xs font-medium text-muted-foreground'

export function SettingsForm({ initial }: { initial: SettingsValues }) {
  const router = useRouter()
  const [f, setF] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  function set<K extends keyof SettingsValues>(k: K, v: string) { setF((p) => ({ ...p, [k]: v })) }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setMsg('')
    const res = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
    setSaving(false)
    if (res.ok) { setMsg('Saqlandi ✓'); router.refresh() } else { const d = await res.json().catch(() => ({})); setMsg(d.error ?? 'Xatolik') }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-5">
      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <p className="text-sm font-semibold text-foreground">Kontaktlar</p>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls}>Telefon</label><input className={input} value={f.phone} onChange={(e) => set('phone', e.target.value)} /></div>
          <div><label className={labelCls}>Telefon (2)</label><input className={input} value={f.phone_secondary} onChange={(e) => set('phone_secondary', e.target.value)} /></div>
          <div><label className={labelCls}>Email</label><input className={input} type="email" value={f.email} onChange={(e) => set('email', e.target.value)} /></div>
          <div><label className={labelCls}>Telegram</label><input className={input} value={f.telegram} onChange={(e) => set('telegram', e.target.value)} /></div>
          <div><label className={labelCls}>Instagram</label><input className={input} value={f.instagram} onChange={(e) => set('instagram', e.target.value)} /></div>
        </div>
      </div>
      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <p className="text-sm font-semibold text-foreground">Manzil & ish vaqti</p>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls}>Manzil (UZ)</label><input className={input} value={f.address_uz} onChange={(e) => set('address_uz', e.target.value)} /></div>
          <div><label className={labelCls}>Manzil (RU)</label><input className={input} value={f.address_ru} onChange={(e) => set('address_ru', e.target.value)} /></div>
          <div><label className={labelCls}>Ish vaqti (UZ)</label><input className={input} value={f.working_hours_uz} onChange={(e) => set('working_hours_uz', e.target.value)} /></div>
          <div><label className={labelCls}>Ish vaqti (RU)</label><input className={input} value={f.working_hours_ru} onChange={(e) => set('working_hours_ru', e.target.value)} /></div>
        </div>
      </div>
      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <p className="text-sm font-semibold text-foreground">Qisqa ma'lumot</p>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls}>Biz haqimizda (UZ)</label><textarea className={`${input} h-20 py-2`} value={f.about_short_uz} onChange={(e) => set('about_short_uz', e.target.value)} /></div>
          <div><label className={labelCls}>Biz haqimizda (RU)</label><textarea className={`${input} h-20 py-2`} value={f.about_short_ru} onChange={(e) => set('about_short_ru', e.target.value)} /></div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-3">
        {msg && <span className="text-sm text-muted-foreground">{msg}</span>}
        <button type="submit" disabled={saving} className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60">{saving ? 'Saqlanmoqda...' : 'Saqlash'}</button>
      </div>
    </form>
  )
}

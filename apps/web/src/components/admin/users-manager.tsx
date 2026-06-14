'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, KeyRound, Plus } from 'lucide-react'

interface User { id: string; email: string; name: string | null; role: string; created_at: string }

const input = 'h-10 w-full rounded-lg border border-input px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'

export function UsersManager({ users, currentEmail }: { users: User[]; currentEmail: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function create(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    const res = await fetch('/api/admin/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name: name || null, password, role: 'admin' }) })
    setBusy(false)
    const d = await res.json().catch(() => ({}))
    if (!res.ok) { setError(d.error ?? 'Xatolik'); return }
    setEmail(''); setName(''); setPassword(''); setOpen(false); router.refresh()
  }

  async function remove(id: string, em: string) {
    if (!window.confirm(`"${em}" o'chirilsinmi?`)) return
    const res = await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' })
    if (res.ok) router.refresh()
    else { const d = await res.json().catch(() => ({})); window.alert(d.error ?? 'Xatolik') }
  }

  async function changePassword(id: string) {
    const pw = window.prompt('Yangi parol (kamida 6 belgi):')
    if (!pw) return
    const res = await fetch('/api/admin/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, password: pw }) })
    if (res.ok) window.alert('Parol yangilandi ✓')
    else { const d = await res.json().catch(() => ({})); window.alert(d.error ?? 'Xatolik') }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover">
          <Plus className="size-4" /> Yangi foydalanuvchi
        </button>
      </div>

      {open && (
        <form onSubmit={create} className="space-y-3 rounded-xl border border-border bg-card p-5">
          {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
          <div className="grid grid-cols-3 gap-3">
            <input className={input} type="email" placeholder="Email *" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input className={input} placeholder="Ism" value={name} onChange={(e) => setName(e.target.value)} />
            <input className={input} type="password" placeholder="Parol * (6+)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={busy} className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60">{busy ? 'Yaratilmoqda...' : 'Yaratish'}</button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-2.5 font-medium">Email</th><th className="px-4 py-2.5 font-medium">Ism</th><th className="px-4 py-2.5 font-medium">Rol</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0 hover:bg-accent">
                <td className="px-4 py-2.5 font-medium text-foreground">{u.email}{u.email === currentEmail && <span className="ml-2 text-xs text-brand">(siz)</span>}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{u.name ?? '—'}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{u.role}</td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => changePassword(u.id)} title="Parolni o'zgartirish" className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-brand"><KeyRound className="size-4" /></button>
                    <button onClick={() => remove(u.id, u.email)} title="O'chirish" className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="size-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

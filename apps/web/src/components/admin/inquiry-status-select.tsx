'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const STATUSES: { value: string; label: string }[] = [
  { value: 'new', label: 'Yangi' },
  { value: 'contacted', label: "Bog'lanildi" },
  { value: 'quoted', label: 'Narx berildi' },
  { value: 'closed', label: 'Yopildi' },
  { value: 'spam', label: 'Spam' },
]

export function InquiryStatusSelect({ id, status }: { id: string; status: string }) {
  const router = useRouter()
  const [value, setValue] = useState(status)
  const [busy, setBusy] = useState(false)

  async function onChange(next: string) {
    setBusy(true)
    setValue(next)
    const res = await fetch('/api/admin/inquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: next }),
    })
    setBusy(false)
    if (res.ok) router.refresh()
    else setValue(status)
  }

  return (
    <select
      value={value}
      disabled={busy}
      onChange={(e) => onChange(e.target.value)}
      className="h-8 rounded-lg border border-neutral-300 px-2 text-xs outline-none focus:border-brand disabled:opacity-50"
    >
      {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
  )
}

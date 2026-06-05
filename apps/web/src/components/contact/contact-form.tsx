'use client'

import { useRef, useState } from 'react'
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

interface ContactFormProps {
  labels: {
    name: string
    namePlaceholder: string
    phone: string
    phonePlaceholder: string
    email: string
    company: string
    message: string
    messagePlaceholder: string
    submit: string
    success: string
    error: string
    honeypotLabel: string
  }
}

type Status = 'idle' | 'loading' | 'success' | 'error'

export function ContactForm({ labels }: ContactFormProps) {
  const [status, setStatus] = useState<Status>('idle')
  const formRef = useRef<HTMLFormElement>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'loading') return

    const fd = new FormData(e.currentTarget)
    if (fd.get('_hp')) return // honeypot

    setStatus('loading')

    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'),
          phone: fd.get('phone'),
          email: fd.get('email') || null,
          company: fd.get('company') || null,
          message: fd.get('message') || null,
          source: 'contact_page',
        }),
      })

      if (!res.ok) throw new Error('Server error')
      setStatus('success')
      formRef.current?.reset()
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <CheckCircle2 className="size-14 text-green-500" />
        <p className="text-[16px] font-semibold text-neutral-800">{labels.success}</p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-1 rounded-lg border border-neutral-200 px-6 py-2.5 text-[13px] font-semibold text-neutral-600 hover:bg-neutral-50"
        >
          {/* send another */}
          {labels.submit.includes('Send') ? 'Send another' : 'Yana yuborish'}
        </button>
      </div>
    )
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot */}
      <input
        name="_hp"
        type="text"
        className="hidden"
        aria-label={labels.honeypotLabel}
        tabIndex={-1}
      />

      {/* Name + Phone */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-neutral-700">
            {labels.name} <span className="text-brand">*</span>
          </label>
          <input
            name="name"
            type="text"
            required
            minLength={2}
            placeholder={labels.namePlaceholder}
            className="w-full rounded-lg border border-neutral-200 px-3.5 py-2.5 text-[14px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-neutral-700">
            {labels.phone} <span className="text-brand">*</span>
          </label>
          <input
            name="phone"
            type="tel"
            required
            placeholder={labels.phonePlaceholder}
            className="w-full rounded-lg border border-neutral-200 px-3.5 py-2.5 text-[14px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10"
          />
        </div>
      </div>

      {/* Email + Company */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-neutral-700">
            {labels.email}
          </label>
          <input
            name="email"
            type="email"
            placeholder="email@kompaniya.uz"
            className="w-full rounded-lg border border-neutral-200 px-3.5 py-2.5 text-[14px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-neutral-700">
            {labels.company}
          </label>
          <input
            name="company"
            type="text"
            placeholder="LLC, OAO, IP..."
            className="w-full rounded-lg border border-neutral-200 px-3.5 py-2.5 text-[14px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10"
          />
        </div>
      </div>

      {/* Message */}
      <div>
        <label className="mb-1.5 block text-[13px] font-semibold text-neutral-700">
          {labels.message}
        </label>
        <textarea
          name="message"
          rows={4}
          placeholder={labels.messagePlaceholder}
          className="w-full resize-y rounded-lg border border-neutral-200 px-3.5 py-2.5 text-[14px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10"
        />
      </div>

      {/* Error */}
      {status === 'error' && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-[13px] text-red-600">
          <AlertCircle className="size-4 shrink-0" />
          {labels.error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={status === 'loading'}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-[14px] font-bold text-white transition-colors hover:bg-brand/90 disabled:opacity-70"
      >
        {status === 'loading' && <Loader2 className="size-4 animate-spin" />}
        {labels.submit}
      </button>
    </form>
  )
}

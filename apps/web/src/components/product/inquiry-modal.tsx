'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageSquare, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

interface InquiryModalProps {
  productId: string
  productName: string
  productSku?: string | null
  labels: {
    triggerBtn: string
    title: string
    name: string
    namePlaceholder: string
    phone: string
    phonePlaceholder: string
    email: string
    company: string
    productLabel: string
    quantity: string
    quantityPlaceholder: string
    message: string
    messagePlaceholder: string
    cancel: string
    done?: string
    submit: string
    success: string
    error: string
    honeypotLabel: string
  }
}

type Status = 'idle' | 'loading' | 'success' | 'error'

export function InquiryModal({ productId, productName, productSku, labels }: InquiryModalProps) {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const formRef = useRef<HTMLFormElement>(null)

  const productDisplay = productSku
    ? `${productName} — ${productSku}`
    : productName

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'loading') return

    const fd = new FormData(e.currentTarget)
    // Honeypot check
    if (fd.get('_hp')) return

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
          quantity: fd.get('quantity') || null,
          message: fd.get('message') || null,
          product_id: productId,
          source: 'product_page',
        }),
      })

      if (!res.ok) throw new Error('Server error')
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  function handleClose() {
    setOpen(false)
    // Reset after animation
    setTimeout(() => {
      setStatus('idle')
      formRef.current?.reset()
    }, 200)
  }

  // Escape-to-close + body scroll lock while open
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-3 font-display text-[15px] font-bold text-white transition-colors hover:bg-brand/90 active:scale-[0.99]"
      >
        <MessageSquare className="size-[18px]" />
        {labels.triggerBtn}
      </button>

      {/* Modal overlay */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-in fade-in-0 duration-200"
          onClick={(e) => e.target === e.currentTarget && handleClose()}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="flex max-h-[90dvh] w-full max-w-[460px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl animate-in zoom-in-95 fade-in-0 duration-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <h2 className="font-display text-[18px] font-bold text-neutral-900">
                {labels.title}
              </h2>
              <button
                type="button"
                onClick={handleClose}
                className="-mr-1 rounded-md p-2 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Success state */}
            {status === 'success' ? (
              <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
                <CheckCircle2 className="size-12 text-green-500" />
                <p className="text-[15px] font-semibold text-neutral-800">{labels.success}</p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-2 rounded-lg border border-neutral-200 px-6 py-2 text-[13px] font-semibold text-neutral-600 hover:bg-neutral-50"
                >
                  {labels.done ?? labels.cancel}
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 overflow-y-auto space-y-3 px-5 py-4">
                  {/* Honeypot */}
                  <input name="_hp" type="text" className="hidden" aria-label={labels.honeypotLabel} tabIndex={-1} />

                  {/* Name + Phone */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-neutral-700">
                        {labels.name} <span className="text-brand">*</span>
                      </label>
                      <input
                        name="name"
                        type="text"
                        required
                        placeholder={labels.namePlaceholder}
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-base sm:text-[13px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-neutral-700">
                        {labels.phone} <span className="text-brand">*</span>
                      </label>
                      <input
                        name="phone"
                        type="tel"
                        required
                        placeholder={labels.phonePlaceholder}
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-base sm:text-[13px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Email + Company */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-neutral-700">
                        {labels.email}
                      </label>
                      <input
                        name="email"
                        type="email"
                        placeholder="email@kompaniya.uz"
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-base sm:text-[13px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-neutral-700">
                        {labels.company}
                      </label>
                      <input
                        name="company"
                        type="text"
                        placeholder="Kompaniya nomi"
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-base sm:text-[13px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Product (readonly) */}
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-neutral-700">
                      {labels.productLabel}
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={productDisplay}
                      className="w-full rounded-lg border border-neutral-100 bg-neutral-50 px-3 py-2 text-base sm:text-[13px] text-neutral-500 outline-none"
                    />
                  </div>

                  {/* Quantity */}
                  <div className="w-1/2">
                    <label className="mb-1 block text-[12px] font-semibold text-neutral-700">
                      {labels.quantity}
                    </label>
                    <input
                      name="quantity"
                      type="text"
                      placeholder={labels.quantityPlaceholder}
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-base sm:text-[13px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10 transition-colors"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-neutral-700">
                      {labels.message}
                    </label>
                    <textarea
                      name="message"
                      rows={3}
                      placeholder={labels.messagePlaceholder}
                      className="w-full resize-y rounded-lg border border-neutral-200 px-3 py-2 text-base sm:text-[13px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10 transition-colors"
                    />
                  </div>

                  {/* Error */}
                  {status === 'error' && (
                    <div className="flex items-center gap-2 rounded-md bg-red-50 px-3 py-2 text-[12px] text-red-600">
                      <AlertCircle className="size-4 shrink-0" />
                      {labels.error}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2.5 border-t border-neutral-200 px-5 py-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-lg border border-neutral-200 px-5 py-2 text-[13px] font-semibold text-neutral-600 hover:bg-neutral-50"
                  >
                    {labels.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="flex items-center gap-1.5 rounded-lg bg-brand px-5 py-2 text-[13px] font-bold text-white hover:bg-brand/90 disabled:opacity-70"
                  >
                    {status === 'loading' ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : null}
                    {labels.submit} →
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}

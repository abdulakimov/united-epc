'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { slugify } from '@/lib/slugify'
import type { ProductImportResult } from '@repo/validators'

// ─── Types ───────────────────────────────────────────────────────────────────

type Spec = {
  key_uz: string
  key_ru: string
  value_uz: string
  value_ru: string
}

type Meta = {
  categories: { id: string; name_uz: string; name_ru: string }[]
  brands: { id: string; name: string }[]
}

type Step = 'url' | 'loading' | 'review' | 'saving' | 'success' | 'error'

type ReviewForm = {
  name_uz: string
  name_ru: string
  description_uz: string
  description_ru: string
  sku: string
  slug: string
  category_id: string
  brand_id: string
  status: 'draft' | 'published'
  specs: Spec[]
  imageFileId: string | null
  imageUrl: string | null
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminImportPage() {
  const [step, setStep] = useState<Step>('url')
  const [url, setUrl] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [meta, setMeta] = useState<Meta>({ categories: [], brands: [] })
  const [form, setForm] = useState<ReviewForm>({
    name_uz: '', name_ru: '', description_uz: '', description_ru: '',
    sku: '', slug: '', category_id: '', brand_id: '', status: 'draft',
    specs: [], imageFileId: null, imageUrl: null,
  })
  const [createdSlug, setCreatedSlug] = useState('')
  const [createdId, setCreatedId] = useState('')
  const [warning, setWarning] = useState('')

  // Categories va brandlarni load qilish
  useEffect(() => {
    fetch('/api/admin/meta')
      .then((r) => r.json())
      .then((data: Meta) => setMeta(data))
      .catch(() => {/* silent */})
  }, [])

  // name_uz o'zgarganda slug auto-update
  const handleNameUzChange = useCallback((val: string) => {
    setForm((f) => ({
      ...f,
      name_uz: val,
      slug: slugify(val),
    }))
  }, [])

  // ── Step 1: URL dan ma'lumot chiqarish ──
  async function handleExtract(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim()) return
    setStep('loading')
    setErrorMsg('')

    try {
      const res = await fetch('/api/ai-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      })
      const data = await res.json()

      if (!res.ok) {
        setErrorMsg((data as { error?: string }).error ?? 'Noma\'lum xatolik')
        setStep('error')
        return
      }

      const fields = data.fields as ProductImportResult
      setForm({
        name_uz: fields.name_uz ?? '',
        name_ru: fields.name_ru ?? '',
        description_uz: fields.description_uz ?? '',
        description_ru: fields.description_ru ?? '',
        sku: fields.sku ?? '',
        slug: slugify(fields.name_uz ?? ''),
        category_id: '',
        brand_id: '',
        status: 'draft',
        specs: (fields.specs ?? []) as Spec[],
        imageFileId: (data as { imageFileId?: string }).imageFileId ?? null,
        imageUrl: (data as { imageUrl?: string }).imageUrl ?? null,
      })
      setStep('review')
    } catch (err) {
      setErrorMsg('Server bilan bog\'lanib bo\'lmadi: ' + String(err))
      setStep('error')
    }
  }

  // ── Step 2: Directus ga saqlash ──
  async function handleSave() {
    setStep('saving')
    setWarning('')
    setErrorMsg('')

    try {
      const res = await fetch('/api/admin/create-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name_uz: form.name_uz,
          name_ru: form.name_ru,
          description_uz: form.description_uz || null,
          description_ru: form.description_ru || null,
          sku: form.sku || null,
          slug: form.slug,
          category_id: form.category_id || null,
          brand_id: form.brand_id || null,
          status: form.status,
          specs: form.specs.length > 0 ? form.specs : null,
          imageFileId: form.imageFileId,
        }),
      })

      const data = await res.json() as {
        success?: boolean; productId?: string; slug?: string
        warning?: string; error?: string; code?: string
      }

      if (!res.ok) {
        if (data.code === 'SLUG_CONFLICT') {
          setErrorMsg(data.error ?? 'Slug band, boshqa nom kiriting')
          setStep('review')
          return
        }
        setErrorMsg(data.error ?? 'Saqlashda xatolik')
        setStep('error')
        return
      }

      setCreatedSlug(data.slug ?? '')
      setCreatedId(data.productId ?? '')
      if (data.warning) setWarning(data.warning)
      setStep('success')
    } catch (err) {
      setErrorMsg('Server xatoligi: ' + String(err))
      setStep('error')
    }
  }

  function handleSpecChange(i: number, field: keyof Spec, val: string) {
    setForm((f) => {
      const specs = [...f.specs]
      specs[i] = { ...specs[i]!, [field]: val }
      return { ...f, specs }
    })
  }

  function handleAddSpec() {
    setForm((f) => ({
      ...f,
      specs: [...f.specs, { key_uz: '', key_ru: '', value_uz: '', value_ru: '' }],
    }))
  }

  function handleRemoveSpec(i: number) {
    setForm((f) => ({ ...f, specs: f.specs.filter((_, idx) => idx !== i) }))
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-bold text-dark">AI Mahsulot Import</h1>
        <p className="mt-1 text-sm text-neutral-500">
          URL kiriting → AI ma'lumot chiqaradi → Ko'rib chiqing → Directus ga saqlang
        </p>
      </div>

      {/* ── URL step ── */}
      {(step === 'url' || step === 'loading') && (
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <form onSubmit={handleExtract} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-dark">
                Mahsulot sahifasi URL
              </label>
              <div className="flex gap-3">
                <Input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/product/..."
                  required
                  disabled={step === 'loading'}
                  className="flex-1"
                />
                <Button type="submit" disabled={step === 'loading'} className="shrink-0">
                  {step === 'loading' ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Tahlil qilinmoqda...
                    </>
                  ) : (
                    'Tahlil qilish'
                  )}
                </Button>
              </div>
              <p className="mt-1.5 text-xs text-neutral-400">
                Jina.ai + GPT-4o-mini — 15–30 soniya ketishi mumkin
              </p>
            </div>
          </form>
        </div>
      )}

      {/* ── Error step ── */}
      {step === 'error' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">Xatolik yuz berdi</p>
            <p className="mt-1 text-sm text-red-600">{errorMsg}</p>
          </div>
          <Button variant="secondary" onClick={() => setStep('url')}>
            ← Qayta urinish
          </Button>
        </div>
      )}

      {/* ── Review form ── */}
      {(step === 'review' || step === 'saving') && (
        <div className="space-y-5">
          {/* Slug conflict xatosi */}
          {errorMsg && (
            <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-700">
              ⚠️ {errorMsg}
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-3">
            {/* ── Rasm ── */}
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <p className="mb-3 text-sm font-semibold text-dark">Rasm</p>
              {form.imageUrl ? (
                <div className="space-y-2">
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-neutral-100">
                    <Image
                      src={form.imageUrl}
                      alt={form.name_uz || 'Product'}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  </div>
                  <p className="break-all text-[10px] text-neutral-400">
                    ID: {form.imageFileId}
                  </p>
                </div>
              ) : (
                <div className="flex aspect-square items-center justify-center rounded-lg bg-neutral-100 text-xs text-neutral-400">
                  Rasm topilmadi
                </div>
              )}
            </div>

            {/* ── Asosiy maydonlar ── */}
            <div className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5 lg:col-span-2">
              <p className="text-sm font-semibold text-dark">Asosiy ma'lumotlar</p>

              {/* Status + Category + Brand */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-500">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, status: e.target.value as 'draft' | 'published' }))
                    }
                    className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-dark outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-500">Kategoriya</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                    className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-dark outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                  >
                    <option value="">— Tanlang —</option>
                    {meta.categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name_uz}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-neutral-500">Brand</label>
                  <select
                    value={form.brand_id}
                    onChange={(e) => setForm((f) => ({ ...f, brand_id: e.target.value }))}
                    className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-dark outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                  >
                    <option value="">— Tanlang —</option>
                    {meta.brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SKU + Slug */}
              <div className="grid grid-cols-2 gap-3">
                <FormField label="SKU / Artikul">
                  <Input
                    value={form.sku}
                    onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                    placeholder="ABC-123"
                  />
                </FormField>
                <FormField label="Slug (URL)">
                  <Input
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                    placeholder="mahsulot-nomi"
                    className={cn(errorMsg ? 'border-orange-400' : '')}
                  />
                </FormField>
              </div>

              {/* Names */}
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Nomi (UZ)" required>
                  <Input
                    value={form.name_uz}
                    onChange={(e) => handleNameUzChange(e.target.value)}
                    placeholder="Mahsulot nomi"
                  />
                </FormField>
                <FormField label="Nomi (RU)" required>
                  <Input
                    value={form.name_ru}
                    onChange={(e) => setForm((f) => ({ ...f, name_ru: e.target.value }))}
                    placeholder="Название продукта"
                  />
                </FormField>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Tavsif (UZ)">
                  <Textarea
                    value={form.description_uz}
                    onChange={(e) => setForm((f) => ({ ...f, description_uz: e.target.value }))}
                    placeholder="Mahsulot tavsifi..."
                    rows={4}
                  />
                </FormField>
                <FormField label="Tavsif (RU)">
                  <Textarea
                    value={form.description_ru}
                    onChange={(e) => setForm((f) => ({ ...f, description_ru: e.target.value }))}
                    placeholder="Описание продукта..."
                    rows={4}
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* ── Specs ── */}
          <div className="rounded-xl border border-neutral-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-dark">
                Texnik xususiyatlar
                {form.specs.length > 0 && (
                  <Badge variant="default" className="ml-2 text-xs">
                    {form.specs.length}
                  </Badge>
                )}
              </p>
              <Button variant="outline" size="sm" onClick={handleAddSpec}>
                + Qo'shish
              </Button>
            </div>

            {form.specs.length === 0 ? (
              <p className="py-4 text-center text-sm text-neutral-400">
                Xususiyatlar yo'q
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      {['Kalit (UZ)', 'Kalit (RU)', 'Qiymat (UZ)', 'Qiymat (RU)', ''].map((h) => (
                        <th key={h} className="pb-2 pr-3 text-xs font-medium text-neutral-500">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {form.specs.map((spec, i) => (
                      <tr key={i} className="border-b last:border-0">
                        {(['key_uz', 'key_ru', 'value_uz', 'value_ru'] as (keyof Spec)[]).map(
                          (field) => (
                            <td key={field} className="py-1.5 pr-3">
                              <Input
                                value={spec[field]}
                                onChange={(e) => handleSpecChange(i, field, e.target.value)}
                                className="h-8 text-xs"
                              />
                            </td>
                          ),
                        )}
                        <td className="py-1.5">
                          <button
                            type="button"
                            onClick={() => handleRemoveSpec(i)}
                            className="text-neutral-400 hover:text-red-500"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Action bar ── */}
          <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-5 py-4">
            <Button
              variant="ghost"
              onClick={() => { setStep('url'); setErrorMsg('') }}
              disabled={step === 'saving'}
            >
              ← Boshqa URL
            </Button>
            <Button
              onClick={handleSave}
              disabled={step === 'saving' || !form.name_uz || !form.name_ru || !form.slug}
              size="lg"
            >
              {step === 'saving' ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Saqlanmoqda...
                </>
              ) : (
                'Directus ga saqlash'
              )}
            </Button>
          </div>
        </div>
      )}

      {/* ── Success step ── */}
      {step === 'success' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-green-200 bg-green-50 p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-lg">
                ✅
              </div>
              <div>
                <p className="font-semibold text-green-800">Mahsulot muvaffaqiyatli yaratildi!</p>
                <p className="mt-1 text-sm text-green-600">ID: {createdId}</p>
                {warning && <p className="mt-2 text-xs text-orange-600">⚠️ {warning}</p>}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`https://admin.unitedepc.uz/admin/content/products/${createdId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button>Directus da ko'rish →</Button>
            </a>
            <a
              href={`/catalog/${createdSlug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="secondary">Saytda ko'rish →</Button>
            </a>
            <Button
              variant="ghost"
              onClick={() => {
                setStep('url')
                setUrl('')
                setErrorMsg('')
                setWarning('')
              }}
            >
              + Yangi mahsulot import
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── FormField ────────────────────────────────────────────────────────────────

function FormField({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-neutral-500">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}

'use client'

import { useState } from 'react'
import { ProductForm, type ProductFormValues } from '@/components/admin/product-form'
import { Sparkles } from 'lucide-react'

interface Option { id: string; name: string }

const EMPTY: ProductFormValues = {
  name_uz: '', name_ru: '', slug: '', description_uz: '', description_ru: '',
  category_id: '', brand_id: '', sku: '', price_on_request: true, price: '',
  currency: 'UZS', in_stock: true, stock_quantity: '', is_featured: false, status: 'draft',
  seo_title_uz: '', seo_title_ru: '', seo_description_uz: '', seo_description_ru: '',
  specs: [], images: [],
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[ʻʼ'`]/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-')
}

export function ImportWizard({ categories, brands }: { categories: Option[]; brands: Option[] }) {
  const [step, setStep] = useState<'url' | 'review'>('url')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [initial, setInitial] = useState<ProductFormValues>(EMPTY)

  async function extract(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/ai-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Xatolik'); setLoading(false); return }

      const f = data.fields as {
        name_uz: string; name_ru: string; description_uz: string; description_ru: string
        sku: string; price: number | null; currency: string; in_stock: boolean
        specs: { key_uz: string; key_ru: string; value_uz: string; value_ru: string }[]
      }
      const catId = categories.find((c) => c.name === data.category_match_name)?.id ?? ''
      const brandId = brands.find((b) => b.name === data.brand_match_name)?.id ?? ''

      setInitial({
        ...EMPTY,
        name_uz: f.name_uz, name_ru: f.name_ru,
        slug: slugify(f.name_uz),
        description_uz: f.description_uz, description_ru: f.description_ru,
        sku: f.sku ?? '',
        category_id: catId, brand_id: brandId,
        price_on_request: f.price == null,
        price: f.price != null ? String(f.price) : '',
        currency: f.currency || 'UZS',
        in_stock: f.in_stock ?? true,
        specs: f.specs ?? [],
        images: data.images ?? [],
      })
      setStep('review')
    } catch {
      setError('Server bilan bog\'lanib bo\'lmadi')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'review') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-lg bg-brand/10 px-4 py-2.5 text-sm text-brand">
          <Sparkles className="size-4" /> AI to'ldirdi — ko'rib chiqing va saqlang. Status default <b>draft</b>.
        </div>
        <ProductForm initial={initial} categories={categories} brands={brands} />
      </div>
    )
  }

  return (
    <div className="max-w-2xl rounded-xl border border-border bg-card p-6">
      <form onSubmit={extract} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Mahsulot sahifasi URL</label>
          <div className="flex gap-3">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/product/..."
              required
              disabled={loading}
              className="h-11 flex-1 rounded-lg border border-input px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <button type="submit" disabled={loading} className="flex items-center gap-1.5 rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60">
              {loading ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Tahlil...
                </>
              ) : (
                <><Sparkles className="size-4" /> Tahlil qilish</>
              )}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">Jina.ai + GPT-4o — rasmlar Cloudinary'ga yuklanadi, 20–40s</p>
        </div>
        {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      </form>
    </div>
  )
}

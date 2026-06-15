'use client'

import { useState } from 'react'
import { LayoutList, LayoutGrid, FileDown, Loader2, ChevronDown } from 'lucide-react'
import { useRouter, usePathname } from '@/i18n/navigation'
import { useSearchParams } from 'next/navigation'
import { buildCatalogUrl } from '@/lib/catalog-url'

interface CatalogToolbarProps {
  currentSort: string
  currentView: string
  locale: string
  labels: {
    resultsFound: string
    sortDefault: string
    sortNewest: string
    viewList: string
    viewGrid: string
  }
}

export function CatalogToolbar({ currentSort, currentView, locale, labels }: CatalogToolbarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [pdfLoading, setPdfLoading] = useState(false)

  function buildPdfUrl() {
    const sp = new URLSearchParams()
    sp.set('locale', locale)
    searchParams.forEach((v, k) => { if (k !== 'view') sp.set(k, v) })
    return `/api/catalog/pdf?${sp.toString()}`
  }

  async function handlePdfDownload() {
    if (pdfLoading) return
    setPdfLoading(true)
    try {
      const res = await fetch(buildPdfUrl())
      if (!res.ok) throw new Error('PDF error')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `unitedepc-pricelist.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {
      alert(locale === 'ru' ? 'Ошибка при скачивании PDF' : 'PDF yuklashda xatolik yuz berdi')
    } finally {
      setPdfLoading(false)
    }
  }

  function buildUrl(overrides: Record<string, string | undefined>) {
    const current = Object.fromEntries(searchParams.entries())
    const merged = { ...current, ...overrides }
    const sp = new URLSearchParams()
    Object.entries(merged).forEach(([k, v]) => {
      if (v) sp.set(k, v)
    })
    sp.delete('page')
    const qs = sp.toString()
    return `${pathname}${qs ? `?${qs}` : ''}`
  }

  return (
    <div className="mb-3 flex items-center justify-between rounded border border-neutral-200 bg-white px-4 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <span className="min-w-0 truncate text-[13px] text-neutral-500">
        {labels.resultsFound}
      </span>

      <div className="flex items-center gap-2">
        {/* PDF download */}
        <button
          type="button"
          onClick={handlePdfDownload}
          disabled={pdfLoading}
          title={locale === 'ru' ? 'Скачать прайс-лист PDF' : 'PDF narxlar ro\'yxatini yuklab olish'}
          className="flex h-8 items-center gap-1.5 rounded border border-neutral-200 bg-white px-2.5 text-[12px] text-neutral-600 transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pdfLoading
            ? <Loader2 className="size-3.5 animate-spin" />
            : <FileDown className="size-3.5" />
          }
          <span className="hidden sm:inline">{pdfLoading ? (locale === 'ru' ? 'Загрузка...' : 'Yuklanmoqda...') : 'PDF'}</span>
        </button>

        {/* Sort */}
        <div className="relative">
          <select
            value={currentSort}
            onChange={(e) => router.push(buildUrl({ sort: e.target.value === 'default' ? undefined : e.target.value }) as '/')}
            className="h-8 appearance-none rounded border border-neutral-200 bg-white pl-2.5 pr-8 text-[12px] text-neutral-600 outline-none focus:border-brand"
          >
            <option value="default">{labels.sortDefault}</option>
            <option value="newest">{labels.sortNewest}</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 text-neutral-400" />
        </div>

        {/* View toggle — desktop only (mobile is always a grid) */}
        <div className="hidden overflow-hidden rounded border border-neutral-200 lg:flex">
          <button
            type="button"
            onClick={() => router.push(buildUrl({ view: undefined }) as '/')}
            title={labels.viewList}
            className={`flex h-8 items-center px-2.5 transition-colors ${
              currentView === 'list'
                ? 'bg-brand text-white'
                : 'bg-white text-neutral-400 hover:bg-neutral-50'
            }`}
          >
            <LayoutList className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => router.push(buildUrl({ view: 'grid' }) as '/')}
            title={labels.viewGrid}
            className={`flex h-8 items-center border-l border-neutral-200 px-2.5 transition-colors ${
              currentView === 'grid'
                ? 'bg-brand text-white'
                : 'bg-white text-neutral-400 hover:bg-neutral-50'
            }`}
          >
            <LayoutGrid className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

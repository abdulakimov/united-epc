'use client'

import { LayoutList, LayoutGrid } from 'lucide-react'
import { useRouter, usePathname } from '@/i18n/navigation'
import { useSearchParams } from 'next/navigation'
import { buildCatalogUrl } from '@/lib/catalog-url'

interface CatalogToolbarProps {
  currentSort: string
  currentView: string
  labels: {
    resultsFound: string
    sortDefault: string
    sortNewest: string
    viewList: string
    viewGrid: string
  }
}

export function CatalogToolbar({ currentSort, currentView, labels }: CatalogToolbarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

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
      <span className="text-[13px] text-neutral-500">
        {labels.resultsFound}
      </span>

      <div className="flex items-center gap-3">
        {/* Sort */}
        <select
          value={currentSort}
          onChange={(e) => router.push(buildUrl({ sort: e.target.value === 'default' ? undefined : e.target.value }) as '/')}
          className="rounded border border-neutral-200 bg-white px-2.5 py-1.5 text-[12px] text-neutral-600 outline-none focus:border-brand"
        >
          <option value="default">{labels.sortDefault}</option>
          <option value="newest">{labels.sortNewest}</option>
        </select>

        {/* View toggle — desktop only (mobile is always a grid) */}
        <div className="hidden overflow-hidden rounded border border-neutral-200 lg:flex">
          <button
            type="button"
            onClick={() => router.push(buildUrl({ view: undefined }) as '/')}
            title={labels.viewList}
            className={`flex items-center px-2.5 py-1.5 transition-colors ${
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
            className={`flex items-center border-l border-neutral-200 px-2.5 py-1.5 transition-colors ${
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

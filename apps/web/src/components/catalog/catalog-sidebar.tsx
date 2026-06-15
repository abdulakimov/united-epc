'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { buildCatalogUrl, type CatalogFilters } from '@/lib/catalog-url'
import { lf } from '@/lib/locale'

interface Category {
  id: string
  slug: string | null
  name_uz: string | null
  name_ru: string | null
}

interface Brand {
  id: string
  slug: string | null
  name_uz: string | null
  name_ru: string | null
}

interface CatalogSidebarProps {
  categories: Category[]
  brands: Brand[]
  filters: CatalogFilters
  locale: string
  bare?: boolean
  labels: {
    filterCategories: string
    filterBrands: string
    filterAvailability: string
    allCategories: string
    allBrands: string
    inStockLabel: string
    clearFilters: string
  }
}

const SHOW_INITIAL = 6
const hasActiveFilter = (f: CatalogFilters) => !!(f.category || f.brand || f.inStock)

export function CatalogSidebar({
  categories,
  brands,
  filters,
  locale,
  bare,
  labels,
}: CatalogSidebarProps) {
  const active = hasActiveFilter(filters)

  const filterLinkClass = (isActive: boolean) =>
    `flex items-center rounded px-2 py-1.5 text-[12px] transition-colors ${
      isActive
        ? 'bg-brand-light font-semibold text-brand'
        : 'text-neutral-700 hover:bg-neutral-50 hover:text-brand'
    }`

  const [catsOpen, setCatsOpen]     = useState(true)
  const [brandsOpen, setBrandsOpen] = useState(true)
  const [showAllCats, setShowAllCats]     = useState(false)
  const [showAllBrands, setShowAllBrands] = useState(false)
  const [catSearch, setCatSearch]     = useState('')
  const [brandSearch, setBrandSearch] = useState('')

  const filteredCats   = catSearch
    ? categories.filter(c => (lf(c as unknown as Record<string, unknown>, 'name', locale)).toLowerCase().includes(catSearch.toLowerCase()))
    : categories
  const filteredBrands = brandSearch
    ? brands.filter(b => (lf(b as unknown as Record<string, unknown>, 'name', locale)).toLowerCase().includes(brandSearch.toLowerCase()))
    : brands

  const visibleCats   = catSearch   ? filteredCats   : (showAllCats   ? filteredCats   : filteredCats.slice(0, SHOW_INITIAL))
  const visibleBrands = brandSearch ? filteredBrands : (showAllBrands ? filteredBrands : filteredBrands.slice(0, SHOW_INITIAL))
  const hiddenCatCount   = filteredCats.length   - SHOW_INITIAL
  const hiddenBrandCount = filteredBrands.length - SHOW_INITIAL

  return (
    <aside className={bare ? '' : 'sticky top-[56px] self-start overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm'}>

      {/* ── Categories ─────────────────────────────────────────────────── */}
      <div className="border-b border-neutral-100">
        <button
          onClick={() => setCatsOpen((v) => !v)}
          className="flex w-full items-center justify-between px-3 py-3 text-left transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <h3 className="text-[13px] font-bold text-dark">{labels.filterCategories}</h3>
          {catsOpen
            ? <ChevronUp className="size-3.5 text-neutral-400" />
            : <ChevronDown className="size-3.5 text-neutral-400" />}
        </button>

        {catsOpen && (
          <div className="pb-2">
            {categories.length > SHOW_INITIAL && (
              <div className="relative mx-3 mb-2">
                <Search className="absolute left-2 top-1/2 size-3 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={catSearch}
                  onChange={e => setCatSearch(e.target.value)}
                  placeholder={locale === 'ru' ? 'Поиск...' : 'Qidirish...'}
                  className="w-full rounded border border-neutral-200 py-1.5 pl-6 pr-2 text-base text-neutral-700 outline-none transition-colors placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/20 sm:text-[12px]"
                />
              </div>
            )}
            <ul className="space-y-0.5 px-3">
              {/* "Barcha kategoriyalar" */}
              <li>
                <Link
                  href={buildCatalogUrl({ ...filters, category: undefined, page: undefined })}
                  locale={locale}
                  className={filterLinkClass(!filters.category)}
                >
                  {labels.allCategories}
                </Link>
              </li>

              {visibleCats.map((cat) => {
                const name   = lf(cat as unknown as Record<string, unknown>, 'name', locale)
                const slug   = cat.slug ?? ''
                const isActive = filters.category === slug
                return (
                  <li key={cat.id}>
                    <Link
                      href={buildCatalogUrl({ ...filters, category: isActive ? undefined : slug, page: undefined })}
                      locale={locale}
                      className={filterLinkClass(isActive)}
                    >
                      {name}
                    </Link>
                  </li>
                )
              })}
            </ul>

            {/* Show more / less */}
            {hiddenCatCount > 0 && (
              <button
                onClick={() => setShowAllCats((v) => !v)}
                className="mt-1 flex w-full items-center gap-1 px-5 py-1.5 text-[11px] font-medium text-brand hover:underline"
              >
                {showAllCats
                  ? <><ChevronUp className="size-3" /> Kamroq</>
                  : <><ChevronDown className="size-3" /> Yana {hiddenCatCount} ta</>}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Brands ─────────────────────────────────────────────────────── */}
      <div className="border-b border-neutral-100">
        <button
          onClick={() => setBrandsOpen((v) => !v)}
          className="flex w-full items-center justify-between px-3 py-3 text-left transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <h3 className="text-[13px] font-bold text-dark">{labels.filterBrands}</h3>
          {brandsOpen
            ? <ChevronUp className="size-3.5 text-neutral-400" />
            : <ChevronDown className="size-3.5 text-neutral-400" />}
        </button>

        {brandsOpen && (
          <div className="pb-2">
            {brands.length > SHOW_INITIAL && (
              <div className="relative mx-3 mb-2">
                <Search className="absolute left-2 top-1/2 size-3 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={brandSearch}
                  onChange={e => setBrandSearch(e.target.value)}
                  placeholder={locale === 'ru' ? 'Поиск...' : 'Qidirish...'}
                  className="w-full rounded border border-neutral-200 py-1.5 pl-6 pr-2 text-base text-neutral-700 outline-none transition-colors placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/20 sm:text-[12px]"
                />
              </div>
            )}
            <ul className="space-y-0.5 px-3">
              <li>
                <Link
                  href={buildCatalogUrl({ ...filters, brand: undefined, page: undefined })}
                  locale={locale}
                  className={filterLinkClass(!filters.brand)}
                >
                  {labels.allBrands}
                </Link>
              </li>

              {visibleBrands.map((brand) => {
                const name   = lf(brand as unknown as Record<string, unknown>, 'name', locale)
                const slug   = brand.slug ?? ''
                const isActive = filters.brand === slug
                return (
                  <li key={brand.id}>
                    <Link
                      href={buildCatalogUrl({ ...filters, brand: isActive ? undefined : slug, page: undefined })}
                      locale={locale}
                      className={filterLinkClass(isActive)}
                    >
                      {name}
                    </Link>
                  </li>
                )
              })}
            </ul>

            {hiddenBrandCount > 0 && (
              <button
                onClick={() => setShowAllBrands((v) => !v)}
                className="mt-1 flex w-full items-center gap-1 px-5 py-1.5 text-[11px] font-medium text-brand hover:underline"
              >
                {showAllBrands
                  ? <><ChevronUp className="size-3" /> Kamroq</>
                  : <><ChevronDown className="size-3" /> Yana {hiddenBrandCount} ta</>}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Availability ───────────────────────────────────────────────── */}
      <div className="border-b border-neutral-100">
        <div className="flex items-center justify-between px-3 py-3">
          <h3 className="text-[13px] font-bold text-dark">{labels.filterAvailability}</h3>
        </div>
        <div className="px-3 pb-3">
          <Link
            href={buildCatalogUrl({ ...filters, inStock: !filters.inStock, page: undefined })}
            locale={locale}
            className={`flex items-center gap-2 rounded px-2 py-1.5 text-[12px] transition-colors ${
              filters.inStock
                ? 'bg-brand-light font-semibold text-brand'
                : 'text-neutral-700 hover:bg-neutral-50 hover:text-brand'
            }`}
          >
            <span
              className={`flex size-3.5 shrink-0 items-center justify-center rounded border transition-colors ${
                filters.inStock ? 'border-brand bg-brand' : 'border-neutral-300 bg-white'
              }`}
            >
              {filters.inStock && (
                <svg viewBox="0 0 10 8" className="size-2.5 fill-none stroke-white stroke-[2]">
                  <polyline points="1,4 3.5,6.5 9,1" />
                </svg>
              )}
            </span>
            {labels.inStockLabel}
          </Link>
        </div>
      </div>

      {/* ── Clear filters ──────────────────────────────────────────────── */}
      {active && (
        <div className="px-4 py-3">
          <Link
            href={buildCatalogUrl({ search: filters.search, sort: filters.sort, view: filters.view })}
            locale={locale}
            className="text-[12px] font-medium text-neutral-700 transition-colors hover:text-brand"
          >
            × {labels.clearFilters}
          </Link>
        </div>
      )}
    </aside>
  )
}

'use client'

import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Link } from '@/i18n/navigation'
import { CatalogSidebar } from './catalog-sidebar'
import { buildCatalogUrl, type CatalogFilters } from '@/lib/catalog-url'

interface Props {
  categories: React.ComponentProps<typeof CatalogSidebar>['categories']
  brands: React.ComponentProps<typeof CatalogSidebar>['brands']
  filters: CatalogFilters
  locale: string
  labels: React.ComponentProps<typeof CatalogSidebar>['labels']
}

export function MobileFilterBar({ categories, brands, filters, locale, labels }: Props) {
  const [open, setOpen] = useState(false)

  const activeCount = (filters.category ? 1 : 0) + (filters.brand ? 1 : 0) + (filters.inStock ? 1 : 0)

  return (
    <div className="lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            className="flex h-11 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-700 active:bg-neutral-50"
          >
            <SlidersHorizontal className="size-4" />
            {locale === 'ru' ? 'Фильтр' : 'Filtr'}
            {activeCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                {activeCount}
              </span>
            )}
          </button>
        </SheetTrigger>
        <SheetContent side="left" className="flex w-[88vw] max-w-sm flex-col gap-0 p-0">
          <SheetTitle className="border-b border-neutral-100 px-4 py-3 text-base font-bold text-dark">
            {locale === 'ru' ? 'Фильтры' : 'Filtrlar'}
          </SheetTitle>

          <div className="flex-1 overflow-y-auto">
            <CatalogSidebar
              categories={categories}
              brands={brands}
              filters={filters}
              locale={locale}
              bare
              labels={labels}
            />
          </div>

          {/* Sticky footer */}
          <div className="border-t border-neutral-100 p-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-11 w-full rounded-lg bg-brand font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              {locale === 'ru' ? 'Показать результаты' : "Natijalarni ko'rsatish"}
            </button>
            {activeCount > 0 && (
              <Link
                href={buildCatalogUrl({ search: filters.search, sort: filters.sort, view: filters.view })}
                locale={locale}
                onClick={() => setOpen(false)}
                className="mt-2 block text-center text-[13px] font-medium text-neutral-700 transition-colors hover:text-brand"
              >
                {labels.clearFilters}
              </Link>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

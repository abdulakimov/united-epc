'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { SlidersHorizontal } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { CatalogSidebar } from './catalog-sidebar'
import type { CatalogFilters } from '@/lib/catalog-url'

interface Props {
  categories: React.ComponentProps<typeof CatalogSidebar>['categories']
  brands: React.ComponentProps<typeof CatalogSidebar>['brands']
  filters: CatalogFilters
  locale: string
  labels: React.ComponentProps<typeof CatalogSidebar>['labels']
}

export function MobileFilterBar({ categories, brands, filters, locale, labels }: Props) {
  const [open, setOpen] = useState(false)
  const sp = useSearchParams()
  // Close the drawer whenever the URL (filters) changes after a tap.
  useEffect(() => { setOpen(false) }, [sp])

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
        <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto p-0">
          <SheetTitle className="border-b border-neutral-100 px-4 py-3 text-base font-bold text-dark">
            Filtrlar
          </SheetTitle>
          <div className="p-3">
            <CatalogSidebar
              categories={categories}
              brands={brands}
              filters={filters}
              locale={locale}
              labels={labels}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { buildCatalogUrl, type CatalogFilters } from '@/lib/catalog-url'

interface CatalogPaginationProps {
  page: number
  totalPages: number
  filters: CatalogFilters
  locale: string
  prevLabel: string
  nextLabel: string
}

export function CatalogPagination({
  page,
  totalPages,
  filters,
  locale,
  prevLabel,
  nextLabel,
}: CatalogPaginationProps) {
  if (totalPages <= 1) return null

  const pageLink = (p: number) =>
    buildCatalogUrl({ ...filters, page: p })

  const pages = buildPageRange(page, totalPages)

  return (
    <nav className="mt-6 flex items-center justify-center gap-1.5" aria-label="Pagination">
      {/* Prev */}
      {page > 1 ? (
        <Link
          href={pageLink(page - 1)}
          locale={locale}
          className="flex size-9 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-500 transition-colors hover:border-brand hover:bg-neutral-50 hover:text-brand sm:size-8"
          aria-label={prevLabel}
        >
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span className="flex size-9 cursor-not-allowed items-center justify-center rounded-md border border-neutral-100 text-neutral-300 sm:size-8">
          <ChevronLeft className="size-4" />
        </span>
      )}

      {/* Pages */}
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`ellipsis-${i}`} className="flex size-9 items-center justify-center text-[13px] text-neutral-400 sm:size-8">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={pageLink(p as number)}
            locale={locale}
            aria-current={p === page ? 'page' : undefined}
            className={`flex size-9 items-center justify-center rounded-md border text-[13px] font-medium transition-colors sm:size-8 ${
              p === page
                ? 'border-brand bg-brand text-white'
                : 'border-neutral-200 bg-white text-neutral-600 hover:border-brand hover:bg-neutral-50 hover:text-brand'
            }`}
          >
            {p}
          </Link>
        )
      )}

      {/* Next */}
      {page < totalPages ? (
        <Link
          href={pageLink(page + 1)}
          locale={locale}
          className="flex size-9 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-500 transition-colors hover:border-brand hover:bg-neutral-50 hover:text-brand sm:size-8"
          aria-label={nextLabel}
        >
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className="flex size-9 cursor-not-allowed items-center justify-center rounded-md border border-neutral-100 text-neutral-300 sm:size-8">
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  )
}

function buildPageRange(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const delta = 2
  const range: (number | '…')[] = []
  const left = Math.max(2, current - delta)
  const right = Math.min(total - 1, current + delta)

  range.push(1)
  if (left > 2) range.push('…')
  for (let p = left; p <= right; p++) range.push(p)
  if (right < total - 1) range.push('…')
  range.push(total)
  return range
}

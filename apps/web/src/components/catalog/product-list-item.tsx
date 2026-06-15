import { CldImage } from '@/components/shared/cld-image'
import { Link } from '@/i18n/navigation'

interface ProductListItemProps {
  id: string
  name: string
  slug: string
  sku?: string | null
  primaryImageId?: string | null
  brandName?: string | null
  categoryName?: string | null
  inStock: boolean
  locale: string
  inquiryLabel: string
  skuPrefix: string
}

const INITIAL_BG = [
  'bg-orange-50',
  'bg-blue-50',
  'bg-green-50',
  'bg-purple-50',
  'bg-red-50',
]

export function ProductListItem({
  name,
  slug,
  sku,
  primaryImageId,
  brandName,
  categoryName,
  inStock,
  locale,
  inquiryLabel,
  skuPrefix,
}: ProductListItemProps) {
  const href = `/products/${slug}`
  const initial = (brandName ?? name).trim().charAt(0).toUpperCase()
  const bgClass = INITIAL_BG[(initial.charCodeAt(0) % INITIAL_BG.length)] ?? 'bg-neutral-50'

  return (
    <div className="relative grid grid-cols-[72px_1fr_auto_auto_auto] items-center overflow-hidden rounded border border-neutral-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition-shadow hover:border-brand hover:shadow-[0_2px_8px_rgba(0,0,0,0.10)]">
      {/* Image */}
      <Link href={href} locale={locale} className="flex size-[72px] shrink-0 items-center justify-center border-r border-neutral-100 bg-neutral-50">
        {primaryImageId ? (
          <CldImage
            publicId={primaryImageId}
            alt={name}
            width={56}
            height={56}
            className="size-14 object-contain"
          />
        ) : (
          <div className={`flex size-10 items-center justify-center rounded font-display text-sm font-bold text-neutral-500 ${bgClass}`}>
            {initial}
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="min-w-0 px-4 py-2.5">
        {brandName && (
          <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.5px] text-neutral-400">
            {brandName}
          </p>
        )}
        <Link
          href={href}
          locale={locale}
          className="block truncate text-[13px] font-semibold text-dark transition-colors after:absolute after:inset-0 after:content-[''] hover:text-brand"
        >
          {name}
        </Link>
        {sku && (
          <p className="mt-0.5 text-[11px] text-neutral-500">
            {skuPrefix} {sku}
          </p>
        )}
      </div>

      {/* Category */}
      {categoryName && (
        <p className="hidden max-w-[160px] shrink-0 truncate px-3 text-[11px] text-neutral-400 lg:block">
          {categoryName}
        </p>
      )}

      {/* Availability */}
      <div className="shrink-0 px-4">
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
            inStock ? 'text-success' : 'text-warning'
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              inStock ? 'bg-success' : 'bg-warning'
            }`}
          />
          {inStock ? (locale === 'ru' ? 'В наличии' : 'Mavjud') : (locale === 'ru' ? 'Под заказ' : 'Buyurtma')}
        </span>
      </div>

      {/* Action */}
      <div className="shrink-0 px-4 py-2.5">
        <Link
          href="/contact"
          locale={locale}
          className="relative z-10 flex h-8 items-center rounded bg-brand px-4 text-[12px] font-semibold text-white transition-colors hover:bg-brand-hover"
        >
          {inquiryLabel}
        </Link>
      </div>
    </div>
  )
}

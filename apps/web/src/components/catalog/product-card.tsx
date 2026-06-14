import { CldImage } from "@/components/shared/cld-image"
import { Badge } from "@/components/ui/badge"
import { Link } from "@/i18n/navigation"

interface ProductCardProps {
  id: string
  name: string
  slug: string
  price?: number | null
  priceOnRequest: boolean
  primaryImageId?: string | null
  categoryName?: string | null
  brandName?: string | null
  inStock: boolean
  locale: string
  priority?: boolean
}

function getLocale(locale: string) {
  return locale === "ru" ? "ru" : "uz"
}

function getProductLabels(locale: string) {
  if (locale === "ru") {
    return { requestPrice: "По запросу", inStock: "В наличии", outOfStock: "Под заказ", more: "Подробнее" }
  }
  return { requestPrice: "Narxi so'rov asosida", inStock: "Mavjud", outOfStock: "Buyurtma", more: "Batafsil" }
}

function formatPrice(price: number, locale: string) {
  const formatted = new Intl.NumberFormat(locale === "ru" ? "ru-UZ" : "uz-UZ", {
    maximumFractionDigits: 0,
  }).format(price)
  return locale === "ru" ? `${formatted} сум` : `${formatted} so'm`
}

export function ProductCard({
  id,
  name,
  slug,
  price,
  priceOnRequest,
  primaryImageId,
  categoryName,
  brandName,
  inStock,
  locale,
  priority,
}: ProductCardProps) {
  const routeLocale = getLocale(locale)
  const labels = getProductLabels(routeLocale)
  const href = `/products/${slug}`
  const displayPrice =
    !priceOnRequest && price != null ? formatPrice(price, routeLocale) : labels.requestPrice
  const brandInitial = (brandName ?? name).trim().charAt(0).toUpperCase()

  return (
    <Link
      id={id}
      href={href}
      locale={routeLocale}
      className="group/card flex h-full flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition-colors hover:border-brand"
    >
      {/* Image (16:9) */}
      <div className="overflow-hidden bg-neutral-50">
        <div className="flex aspect-video items-center justify-center">
          {primaryImageId ? (
            <CldImage
              publicId={primaryImageId}
              alt={name}
              width={400}
              height={300}
              watermark
              {...(priority ? { priority: true } : {})}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="h-full w-full object-contain transition-transform duration-200 group-hover/card:scale-105"
            />
          ) : (
            <div className="flex size-14 items-center justify-center rounded-md bg-brand-light font-display text-lg font-semibold text-brand">
              {brandInitial}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-1 p-2.5 sm:gap-1.5 sm:p-3">
        <div className="flex min-h-4 items-center justify-between gap-2">
          {brandName ? (
            <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-neutral-500 sm:text-xs">
              {brandName}
            </p>
          ) : (
            <span />
          )}
          {categoryName ? (
            <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
              {categoryName}
            </Badge>
          ) : null}
        </div>

        <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-neutral-900 transition-colors group-hover/card:text-brand sm:text-sm">
          {name}
        </p>

        <p className="mt-auto pt-1 text-[13px] font-medium text-dark sm:text-sm">{displayPrice}</p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-neutral-200 p-2.5 sm:p-3">
        <Badge variant={inStock ? "success" : "error"}>
          {inStock ? labels.inStock : labels.outOfStock}
        </Badge>
        <span className="hidden items-center gap-0.5 text-xs font-medium text-brand opacity-0 transition-opacity group-hover/card:opacity-100 sm:inline-flex">
          {labels.more} →
        </span>
      </div>
    </Link>
  )
}

export type { ProductCardProps }

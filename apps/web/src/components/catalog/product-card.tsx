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
  const hasPrice = !priceOnRequest && price != null
  const displayPrice =
    !priceOnRequest && price != null ? formatPrice(price, routeLocale) : labels.requestPrice
  const brandInitial = (brandName ?? name).trim().charAt(0).toUpperCase()

  const stockIndicator = (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
        inStock ? "text-emerald-600" : "text-amber-600"
      }`}
    >
      <span
        className={`size-1.5 rounded-full ${inStock ? "bg-emerald-500" : "bg-amber-500"}`}
      />
      {inStock ? labels.inStock : labels.outOfStock}
    </span>
  )

  return (
    <Link
      id={id}
      href={href}
      locale={routeLocale}
      className="group/card flex h-full flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
    >
      {/* Image (4:3) */}
      <div className="overflow-hidden bg-neutral-50">
        <div className="flex aspect-[4/3] items-center justify-center p-3 sm:p-4">
          {primaryImageId ? (
            <CldImage
              publicId={primaryImageId}
              alt={name}
              width={400}
              height={300}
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
            <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-neutral-500 sm:text-xs">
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

        <p
          className={`mt-auto pt-1 ${
            hasPrice
              ? "text-[15px] font-bold text-neutral-900 tabular-nums sm:text-base"
              : "text-[13px] font-medium text-neutral-500"
          }`}
        >
          {displayPrice}
        </p>

        {/* Stock indicator — mobile (footer is sm+ only) */}
        <div className="pt-0.5 sm:hidden">{stockIndicator}</div>
      </div>

      {/* Footer — desktop/tablet only */}
      <div className="hidden items-center justify-between gap-2 border-t border-neutral-200 p-2.5 sm:flex sm:p-3">
        {stockIndicator}
        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-dark opacity-0 transition-opacity hover:text-brand group-hover/card:opacity-100">
          {labels.more} →
        </span>
      </div>
    </Link>
  )
}

export type { ProductCardProps }

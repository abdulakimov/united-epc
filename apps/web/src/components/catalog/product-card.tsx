import { CldImage } from "@/components/shared/cld-image"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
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
    return {
      requestPrice: "По запросу",
      inStock: "В наличии",
      outOfStock: "Нет в наличии",
      inquiry: "Запросить",
    }
  }

  return {
    requestPrice: "Narxi so'rov asosida",
    inStock: "Mavjud",
    outOfStock: "Mavjud emas",
    inquiry: "So'rov yuborish",
  }
}

function formatPrice(price: number, locale: string) {
  return new Intl.NumberFormat(locale === "ru" ? "ru-UZ" : "uz-UZ", {
    maximumFractionDigits: 0,
  }).format(price)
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
    !priceOnRequest && price != null
      ? formatPrice(price, routeLocale)
      : labels.requestPrice
  const brandInitial = (brandName ?? name).trim().charAt(0).toUpperCase()

  return (
    <Card
      id={id}
      size="sm"
      className="h-full gap-0 rounded-lg border border-neutral-200 bg-white py-0 shadow-sm transition-colors hover:border-brand"
    >
      <CardHeader className="p-0">
        <Link
          href={href}
          locale={routeLocale}
          className="block overflow-hidden rounded-t-lg bg-neutral-50"
        >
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
                className="h-full w-full object-contain transition-transform group-hover/card:scale-105"
              />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-md bg-brand-light font-display text-lg font-semibold text-brand">
                {brandInitial}
              </div>
            )}
          </div>
        </Link>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex min-h-5 items-center justify-between gap-2">
          {brandName ? (
            <p className="truncate text-xs font-semibold uppercase text-neutral-500">
              {brandName}
            </p>
          ) : null}
          {categoryName ? (
            <Badge variant="outline" className="shrink-0">
              {categoryName}
            </Badge>
          ) : null}
        </div>

        <Link
          href={href}
          locale={routeLocale}
          className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900 transition-colors hover:text-brand"
        >
          {name}
        </Link>

        <p className="mt-auto text-sm font-medium text-dark">{displayPrice}</p>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 border-t border-neutral-200 bg-white p-3">
        <Badge variant={inStock ? "success" : "error"}>
          {inStock ? labels.inStock : labels.outOfStock}
        </Badge>
        <Button type="button" size="sm">
          {labels.inquiry}
        </Button>
      </CardFooter>
    </Card>
  )
}

export type { ProductCardProps }

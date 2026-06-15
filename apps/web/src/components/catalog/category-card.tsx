import { CldImage } from "@/components/shared/cld-image"
import { Card, CardContent } from "@/components/ui/card"
import { Link } from "@/i18n/navigation"
import { resolveCategoryIcon } from "./category-icons"

interface CategoryCardProps {
  name: string
  slug: string
  imageId?: string | null
  icon?: string | null
  locale: string
}

function getLocale(locale: string) {
  return locale === "ru" ? "ru" : "uz"
}

export function CategoryCard({
  name,
  slug,
  imageId,
  icon,
  locale,
}: CategoryCardProps) {
  const routeLocale = getLocale(locale)
  const Icon = resolveCategoryIcon(icon, slug)

  return (
    <Card className="rounded-lg border border-neutral-200 bg-white py-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-md">
      <Link href={`/catalog/${slug}`} locale={routeLocale} className="block">
        <CardContent className="flex flex-col items-center gap-1.5 p-2 text-center sm:gap-2.5 sm:p-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-brand-light sm:size-14">
            {imageId ? (
              <CldImage
                publicId={imageId}
                alt={name}
                width={64}
                height={64}
                sizes="64px"
                className="size-6 object-contain sm:size-9"
              />
            ) : (
              <Icon className="size-5 text-brand sm:size-7" strokeWidth={1.75} aria-hidden="true" />
            )}
          </div>
          <p className="line-clamp-2 text-[11px] font-semibold leading-tight text-neutral-900 transition-colors group-hover/card:text-brand sm:text-xs">
            {name}
          </p>
        </CardContent>
      </Link>
    </Card>
  )
}

export type { CategoryCardProps }

import Image from "next/image"

import { Card, CardContent } from "@/components/ui/card"
import { Link } from "@/i18n/navigation"

interface CategoryCardProps {
  name: string
  slug: string
  image?: string | null
  locale: string
}

function getLocale(locale: string) {
  return locale === "ru" ? "ru" : "uz"
}

export function CategoryCard({
  name,
  slug,
  image,
  locale,
}: CategoryCardProps) {
  const routeLocale = getLocale(locale)

  return (
    <Card className="rounded-lg border border-neutral-200 bg-white py-0 shadow-sm transition-colors hover:border-brand">
      <Link href={`/catalog/${slug}`} locale={routeLocale} className="block">
        <CardContent className="flex flex-col items-center gap-3 p-4 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-brand-light">
            {image ? (
              <Image
                src={image}
                alt={name}
                width={96}
                height={96}
                sizes="96px"
                className="size-12 object-contain"
              />
            ) : (
              <span className="font-display text-lg font-semibold text-brand">
                {name.trim().charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <p className="line-clamp-2 text-sm font-semibold text-neutral-900 transition-colors group-hover/card:text-brand">
            {name}
          </p>
        </CardContent>
      </Link>
    </Card>
  )
}

export type { CategoryCardProps }

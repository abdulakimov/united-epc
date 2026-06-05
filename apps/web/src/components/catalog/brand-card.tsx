import Image from "next/image"

import { Card, CardContent } from "@/components/ui/card"
import { Link } from "@/i18n/navigation"

interface BrandCardProps {
  name: string
  slug: string
  logo?: string | null
  locale: string
}

function getLocale(locale: string) {
  return locale === "ru" ? "ru" : "uz"
}

export function BrandCard({ name, slug, logo, locale }: BrandCardProps) {
  const routeLocale = getLocale(locale)

  return (
    <Card className="rounded-lg border border-neutral-200 bg-white py-0 shadow-sm transition-colors hover:border-brand">
      <Link href={`/brands/${slug}`} locale={routeLocale} className="block">
        <CardContent className="flex min-h-24 items-center justify-center p-4">
          {logo ? (
            <Image
              src={logo}
              alt={name}
              width={160}
              height={80}
              sizes="160px"
              className="max-h-16 w-auto object-contain"
            />
          ) : (
            <span className="text-center font-display text-base font-semibold uppercase text-neutral-500 transition-colors group-hover/card:text-brand">
              {name}
            </span>
          )}
        </CardContent>
      </Link>
    </Card>
  )
}

export type { BrandCardProps }

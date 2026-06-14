import { getTranslations } from "next-intl/server"
import Image from "next/image"

import { Link } from "@/i18n/navigation"

interface FooterProps {
  phone: string
  email: string
  address: string
  telegram?: string
  instagram?: string
  workingHours: string
  categories: Array<{
    name_uz: string
    name_ru: string
    slug: string | null
  }>
  locale: string
}

function getCategoryName(
  category: FooterProps["categories"][number],
  locale: string
) {
  return locale === "ru" ? category.name_ru : category.name_uz
}

export async function Footer({
  phone,
  email,
  address,
  telegram,
  instagram,
  workingHours,
  categories,
  locale,
}: FooterProps) {
  const t = await getTranslations({ locale, namespace: "footer" })
  const common = await getTranslations({ locale, namespace: "common" })
  const topCategories = categories.slice(0, 6)
  const currentYear = 2026

  return (
    <footer className="bg-dark text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="flex flex-col gap-4">
            <Link href="/" locale={locale} className="inline-block">
              <Image
                src="/logo.png"
                alt="UNITED EPC"
                width={130}
                height={44}
                className="h-8 w-auto object-contain brightness-0 invert"
              />
            </Link>
            <p className="max-w-sm text-sm leading-6 text-neutral-200">
              {t("tagline")}
            </p>
            <div className="flex flex-col gap-2 text-sm text-neutral-200">
              <a
                href={`tel:${phone}`}
                className="transition-colors hover:text-brand"
              >
                {phone}
              </a>
              <a
                href={`mailto:${email}`}
                className="transition-colors hover:text-brand"
              >
                {email}
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-normal text-white">
              {t("catalog")}
            </h2>
            <nav className="flex flex-col gap-2 text-sm text-neutral-200">
              {topCategories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/catalog/${category.slug}`}
                  locale={locale}
                  className="transition-colors hover:text-brand"
                >
                  {getCategoryName(category, locale)}
                </Link>
              ))}
              <Link
                href="/catalog"
                locale={locale}
                className="font-medium text-brand transition-colors hover:text-brand-hover"
              >
                {t("allProducts")}
              </Link>
            </nav>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-normal text-white">
              {t("contact")}
            </h2>
            <div className="flex flex-col gap-2 text-sm leading-6 text-neutral-200">
              <p>{address}</p>
              <p>{workingHours}</p>
              {telegram ? (
                <a
                  href={telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-brand"
                >
                  {t("telegram")}
                </a>
              ) : null}
              {instagram ? (
                <a
                  href={instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-brand"
                >
                  {t("instagram")}
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-neutral-700 pt-5 text-sm text-neutral-500">
          {t("copyright", { year: currentYear, brand: common("brand_name") })}
        </div>
      </div>
    </footer>
  )
}

export type { FooterProps }

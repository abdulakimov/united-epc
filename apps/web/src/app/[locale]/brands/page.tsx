import { type Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { ExternalLink } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import { getBrands } from '@/lib/catalog'
import { lf } from '@/lib/locale'
import { CldImage } from '@/components/shared/cld-image'
import { alts } from '@/lib/seo'

export const revalidate = 3600

interface PageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'pages' })
  return {
    title: t('brands_title'),
    description: t('brands_meta'),
    alternates: alts(locale, '/brands'),
  }
}

export default async function BrandsPage({ params }: PageProps) {
  const { locale } = await params

  const [t, brands] = await Promise.all([
    getTranslations({ locale, namespace: 'pages' }),
    getBrands(),
  ])


  return (
    <div className="min-h-screen bg-neutral-50 py-10">
      <div className="mx-auto max-w-[1200px] px-5">

        {/* ── Breadcrumb ──────────────────────────────────────────────── */}
        <nav className="mb-6 flex items-center gap-1.5 text-xs text-neutral-500">
          <Link href="/" locale={locale} className="transition-colors hover:text-brand">
            {locale === 'ru' ? 'Главная' : 'Bosh sahifa'}
          </Link>
          <span>/</span>
          <span className="text-neutral-700">{t('brands_title')}</span>
        </nav>

        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className="mb-8">
          <h1 className="mb-2 font-display text-[28px] font-bold text-dark md:text-[32px]">
            {t('brands_title')}
          </h1>
          <p className="text-[15px] text-neutral-500">{t('brands_subtitle')}</p>
        </div>

        {/* ── Brands grid ─────────────────────────────────────────────── */}
        {brands.length === 0 ? (
          <div className="rounded-xl bg-white py-20 text-center shadow-sm">
            <p className="text-neutral-500">{t('brands_no_brands')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {brands.map((brand) => {
              const name = lf(brand as Record<string, unknown>, 'name', locale)
              return (
                <Link
                  key={brand.id}
                  href={`/brands/${brand.slug}`}
                  locale={locale}
                  className="group flex flex-col items-center rounded-xl bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Logo */}
                  <div className="mb-4 flex h-16 w-full items-center justify-center">
                    {brand.logo_public_id ? (
                      <CldImage
                        publicId={brand.logo_public_id}
                        alt={name}
                        width={120}
                        height={56}
                        className="max-h-14 w-auto object-contain opacity-60 transition-opacity group-hover:opacity-100"
                      />
                    ) : (
                      <div className="flex size-14 items-center justify-center rounded-xl bg-neutral-100">
                        <span className="font-display text-[20px] font-bold uppercase text-neutral-400">
                          {name.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Name */}
                  <span className="text-center text-[13px] font-semibold text-neutral-700 transition-colors group-hover:text-brand">
                    {name}
                  </span>
                </Link>
              )
            })}
          </div>
        )}

        {/* ── CTA ─────────────────────────────────────────────────────── */}
        {brands.length > 0 && (
          <div className="mt-10 rounded-2xl border border-brand/20 bg-brand/5 px-8 py-8 text-center">
            <p className="mb-4 text-[15px] font-semibold text-dark">
              {locale === 'ru'
                ? 'Хотите найти товар по бренду?'
                : 'Brend bo\'yicha mahsulot qidirmoqchimisiz?'}
            </p>
            <Link
              href="/catalog"
              locale={locale}
              className="inline-flex items-center rounded-xl bg-brand px-7 py-3 text-[14px] font-bold text-white transition-colors hover:bg-brand/90"
            >
              {t('brands_view_catalog')}
            </Link>
          </div>
        )}

      </div>
    </div>
  )
}

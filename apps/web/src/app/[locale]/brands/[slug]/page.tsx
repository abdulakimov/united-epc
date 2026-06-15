import { type Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ExternalLink } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import { getBrandBySlug } from '@/lib/catalog'
import { getProducts } from '@/lib/products'
import { lf } from '@/lib/locale'
import { CldImage } from '@/components/shared/cld-image'
import { ProductCard } from '@/components/catalog/product-card'
import { alts } from '@/lib/seo'

export const revalidate = 3600

interface PageProps {
  params: Promise<{ locale: string; slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params
  const brand = await getBrandBySlug(slug)
  if (!brand) return {}

  const name = lf(brand as Record<string, unknown>, 'name', locale)
  const desc = lf(brand as Record<string, unknown>, 'description', locale)

  return {
    title: name,
    description: desc || `${name} mahsulotlari — UNITED EPC`,
    alternates: alts(locale, `/brands/${slug}`),
  }
}

export default async function BrandDetailPage({ params }: PageProps) {
  const { locale, slug } = await params

  const [t, brand] = await Promise.all([
    getTranslations({ locale, namespace: 'pages' }),
    getBrandBySlug(slug),
  ])

  if (!brand) notFound()

  const name = lf(brand as Record<string, unknown>, 'name', locale)
  const description = lf(brand as Record<string, unknown>, 'description', locale)

  // Get products for this brand (first page, 12 items)
  const { items: products, total } = await getProducts({
    brandSlug: slug,
    pageSize: 12,
  })

  return (
    <div className="min-h-screen bg-neutral-50 py-10">
      <div className="mx-auto max-w-[1200px] px-5">

        {/* ── Breadcrumb ──────────────────────────────────────────────── */}
        <nav className="mb-6 flex items-center gap-1.5 text-xs text-neutral-500">
          <Link href="/" locale={locale} className="transition-colors hover:text-brand">
            {locale === 'ru' ? 'Главная' : 'Bosh sahifa'}
          </Link>
          <span>/</span>
          <Link href="/brands" locale={locale} className="transition-colors hover:text-brand">
            {t('brands_title')}
          </Link>
          <span>/</span>
          <span className="text-neutral-700">{name}</span>
        </nav>

        {/* ── Brand hero ──────────────────────────────────────────────── */}
        <div className="mb-8 flex flex-col items-start gap-6 rounded-2xl bg-white p-7 shadow-sm sm:flex-row sm:items-center">
          {/* Logo */}
          <div className="flex h-20 w-32 shrink-0 items-center justify-center rounded-xl bg-neutral-50">
            {brand.logo_public_id ? (
              <CldImage
                publicId={brand.logo_public_id}
                alt={name}
                width={128}
                height={72}
                className="max-h-16 w-auto object-contain"
              />
            ) : (
              <span className="font-display text-[32px] font-bold uppercase text-neutral-300">
                {name.charAt(0)}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <h1 className="mb-2 font-display text-[26px] font-bold text-dark">{name}</h1>
            {description && (
              <p className="mb-3 text-[14px] leading-relaxed text-neutral-500">{description}</p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              {brand.website && (
                <a
                  href={brand.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-lg border border-neutral-200 px-4 py-2 text-[13px] font-semibold text-neutral-600 transition-colors hover:border-brand hover:text-brand"
                >
                  <ExternalLink className="size-3.5" />
                  {t('brands_visit_site')}
                </a>
              )}
              {total > 0 && (
                <span className="rounded-full bg-brand/10 px-3 py-1.5 text-[12px] font-semibold text-brand">
                  {total} {t('brands_products')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Products ────────────────────────────────────────────────── */}
        {products.length > 0 ? (
          <>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-[20px] font-bold text-dark">
                {t('brands_products')}
              </h2>
              {total > 12 && (
                <Link
                  href={`/catalog?brand=${slug}`}
                  locale={locale}
                  className="text-[13px] font-semibold text-brand hover:underline"
                >
                  {locale === 'ru' ? `Все ${total} товаров →` : `Barcha ${total} mahsulot →`}
                </Link>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {products.map((product) => {
                const primaryFileId =
                  product.products_images[0]?.cloudinary_public_id ?? null
                return (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={lf(product as Record<string, unknown>, 'name', locale)}
                    slug={product.slug ?? ''}
                    price={product.price != null ? Number(product.price) : null}
                    priceOnRequest={product.price_on_request ?? true}
                    primaryImageId={primaryFileId}
                    categoryName={
                      product.categories
                        ? lf(product.categories as Record<string, unknown>, 'name', locale)
                        : null
                    }
                    brandName={name}
                    inStock={product.in_stock ?? false}
                    locale={locale}
                  />
                )
              })}
            </div>

            {total > 12 && (
              <div className="mt-8 text-center">
                <Link
                  href={`/catalog?brand=${slug}`}
                  locale={locale}
                  className="inline-flex items-center rounded-xl border border-neutral-200 bg-white px-7 py-3 text-[14px] font-semibold text-neutral-700 shadow-sm transition-colors hover:border-brand hover:text-brand"
                >
                  {locale === 'ru'
                    ? `Смотреть все ${total} товаров →`
                    : `Barcha ${total} mahsulotni ko'rish →`}
                </Link>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl bg-white py-16 text-center shadow-sm">
            <p className="text-[15px] text-neutral-400">
              {locale === 'ru' ? 'Товары пока не добавлены' : 'Mahsulotlar hali qo\'shilmagan'}
            </p>
            <Link
              href="/catalog"
              locale={locale}
              className="mt-4 inline-block text-[13px] font-semibold text-brand hover:underline"
            >
              {t('brands_view_catalog')}
            </Link>
          </div>
        )}

      </div>
    </div>
  )
}

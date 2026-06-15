import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { FileText, Download } from 'lucide-react'
import type { Metadata } from 'next'

import { Link } from '@/i18n/navigation'
import { lf, mediaUrl } from '@/lib/locale'
import { cldUrl } from '@/lib/cloudinary-url'
import { alts } from '@/lib/seo'
import { specsForDisplay } from '@/lib/specs'
import { getProductBySlug, getSimilarProducts } from '@/lib/products'
import { ProductGallery } from '@/components/product/product-gallery'
import { InquiryModal } from '@/components/product/inquiry-modal'
import { ProductCard } from '@/components/catalog/product-card'

interface ProductPageProps {
  params: Promise<{ locale: string; slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { locale, slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Not Found' }

  const name = lf(product as Record<string, unknown>, 'name', locale)
  const title = lf(product as Record<string, unknown>, 'seo_title', locale) || `${name} — UNITED EPC`
  const description =
    (lf(product as Record<string, unknown>, 'seo_description', locale) ||
      lf(product as Record<string, unknown>, 'description', locale))?.slice(0, 160) || undefined
  const ogId = product.products_images?.[0]?.cloudinary_public_id
  const ogImage = ogId ? cldUrl(ogId, { width: 1200 }) ?? undefined : undefined

  return {
    title,
    description,
    alternates: alts(locale, `/products/${slug}`),
    openGraph: {
      type: 'website',
      title,
      ...(description ? { description } : {}),
      ...(ogImage ? { images: [{ url: ogImage, alt: name }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      ...(description ? { description } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale, slug } = await params

  const [product, t, tInquiry] = await Promise.all([
    getProductBySlug(slug),
    getTranslations({ locale, namespace: 'product' }),
    getTranslations({ locale, namespace: 'inquiry' }),
  ])

  if (!product) {
    notFound()
  }

  const name = lf(product as Record<string, unknown>, 'name', locale)
  const description = lf(product as Record<string, unknown>, 'description', locale)
  const brandName = product.brands ? lf(product.brands as Record<string, unknown>, 'name', locale) : null
  const categoryName = product.categories ? lf(product.categories as Record<string, unknown>, 'name', locale) : null
  const categorySlug = product.categories?.slug ?? null

  // Images: Cloudinary gallery
  const images = product.products_images.map((img) => ({
    publicId: img.cloudinary_public_id,
    alt: lf(img as Record<string, unknown>, 'alt', locale) || name,
  }))

  // Specs
  const specs = specsForDisplay(product.specs, locale)

  // Documents
  const docs = product.products_documents ?? []

  // Similar products (same category, loaded in parallel)
  const similar = product.category_id
    ? await getSimilarProducts(product.id, product.category_id, 4)
    : []

  const inStockLabel = product.in_stock ? t('in_stock') : t('on_order')
  const inStockColor = product.in_stock ? 'text-success' : 'text-warning'

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://unitedepc.uz'
  const firstImage = cldUrl(images[0]?.publicId, { width: 1200 }) ?? undefined

  // JSON-LD structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: description || undefined,
    ...(firstImage ? { image: [firstImage] } : {}),
    url: `${siteUrl}/${locale}/products/${slug}`,
    ...(brandName ? {
      brand: { '@type': 'Brand', name: brandName },
    } : {}),
    ...(categoryName ? {
      category: categoryName,
    } : {}),
    offers: {
      '@type': 'Offer',
      availability: product.in_stock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/PreOrder',
      priceCurrency: product.currency ?? 'UZS',
      ...(product.price != null && !product.price_on_request
        ? { price: Number(product.price).toFixed(2) }
        : {}),
      seller: {
        '@type': 'Organization',
        name: 'UNITED EPC',
      },
    },
    ...(product.sku ? { sku: product.sku } : {}),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    <div className="bg-neutral-50">
      <div className="mx-auto max-w-[1200px] px-5">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 py-3 text-[12px] text-neutral-400">
          <Link href="/" locale={locale} className="hover:text-brand">
            {locale === 'ru' ? 'Главная' : 'Bosh sahifa'}
          </Link>
          <span>/</span>
          <Link href="/catalog" locale={locale} className="hover:text-brand">
            {locale === 'ru' ? 'Каталог' : 'Katalog'}
          </Link>
          {categorySlug && categoryName && (
            <>
              <span>/</span>
              <Link
                href={`/catalog?category=${categorySlug}`}
                locale={locale}
                className="hover:text-brand"
              >
                {categoryName}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="max-w-[200px] truncate text-neutral-600">{name}</span>
        </nav>

        {/* Product layout */}
        <div className="grid grid-cols-1 gap-5 pb-8 lg:grid-cols-2 lg:items-start">
          {/* Gallery */}
          <div className="lg:sticky lg:top-4">
            <ProductGallery images={images} productName={name} />
          </div>

          {/* Info card */}
          <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
            {/* Brand + availability */}
            <div className="mb-2.5 flex items-center gap-2.5">
              {brandName && (
                <span className="rounded bg-brand-light px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand">
                  {brandName}
                </span>
              )}
              <span className={`text-[12px] font-semibold ${inStockColor}`}>
                ● {inStockLabel}
              </span>
            </div>

            {/* Title */}
            <h1 className="mb-2.5 font-display text-[24px] font-bold leading-[1.3] text-neutral-900">
              {name}
            </h1>

            {/* Meta */}
            <div className="mb-3.5 flex flex-wrap items-center gap-4 border-b border-neutral-100 pb-3.5 text-[12px] text-neutral-500">
              {product.sku && (
                <span>
                  {t('sku')}:{' '}
                  <strong className="font-semibold text-neutral-800">{product.sku}</strong>
                </span>
              )}
              {categoryName && (
                <span>
                  {t('category')}:{' '}
                  <strong className="font-semibold text-neutral-800">{categoryName}</strong>
                </span>
              )}
            </div>

            {/* Price */}
            <div className="mb-4 border-b border-neutral-100 pb-4">
              {!product.price_on_request && product.price != null ? (
                <p className="text-[26px] font-bold leading-none text-neutral-900 tabular-nums">
                  {new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'uz-UZ', { maximumFractionDigits: 0 }).format(Number(product.price))}
                  {' '}<span className="text-[16px] font-normal text-neutral-500">{locale === 'ru' ? 'сум' : "so'm"}</span>
                </p>
              ) : (
                <p className="text-[18px] font-semibold text-neutral-700">
                  {locale === 'ru' ? 'Цена по запросу' : "Narx so'rov asosida"}
                </p>
              )}
            </div>

            {/* Description */}
            {description && (
              <p className="mb-4 whitespace-pre-line border-b border-neutral-100 pb-4 text-[13px] leading-[1.65] text-neutral-600">
                {description}
              </p>
            )}

            {/* Specs */}
            {specs.length > 0 && (
              <div className="mb-4">
                <p className="mb-2 text-[13px] font-bold text-neutral-800">{t('specs_title')}</p>
                <table className="w-full border-collapse">
                  <tbody>
                    {specs.map((row, i) =>
                      row.key ? (
                        <tr key={i} className="odd:bg-neutral-50/60">
                          <td className="w-2/5 py-2 pr-6 align-top text-[12px] text-neutral-500">{row.key}</td>
                          <td className="py-2 align-top text-[12px] font-medium text-neutral-800 break-words">
                            {row.value}
                          </td>
                        </tr>
                      ) : (
                        <tr key={i} className="odd:bg-neutral-50/60">
                          <td colSpan={2} className="py-2 text-[12px] text-neutral-700">
                            {row.value}
                          </td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Documents */}
            {docs.length > 0 && (
              <div className="mb-4 border-b border-neutral-100 pb-4">
                <p className="mb-2 text-[13px] font-bold text-neutral-800">{t('docs_title')}</p>
                <div className="space-y-1">
                  {docs.map((doc) => {
                    const docName =
                      lf(doc as Record<string, unknown>, 'name', locale) || 'Document'
                    const docUrl = mediaUrl(doc.url)
                    return (
                      <div
                        key={doc.id}
                        className="flex items-center gap-2.5 py-1.5 text-[12px]"
                      >
                        <div className="flex size-7 shrink-0 items-center justify-center rounded bg-red-100">
                          <FileText className="size-3.5 text-red-600" />
                        </div>
                        <span className="flex-1 font-medium text-neutral-800">{docName}</span>
                        {docUrl && (
                          <a
                            href={docUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 font-semibold text-brand hover:underline"
                          >
                            <Download className="size-3" />
                            {t('download')}
                          </a>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* CTA */}
            <InquiryModal
              productId={product.id}
              productName={name}
              productSku={product.sku}
              labels={{
                triggerBtn: t('request_button'),
                title: tInquiry('title_product'),
                name: tInquiry('name'),
                namePlaceholder: tInquiry('name_placeholder'),
                phone: tInquiry('phone'),
                phonePlaceholder: tInquiry('phone_placeholder'),
                email: tInquiry('email'),
                company: tInquiry('company'),
                productLabel: tInquiry('product_label'),
                quantity: tInquiry('quantity'),
                quantityPlaceholder: tInquiry('quantity_placeholder'),
                message: tInquiry('message'),
                messagePlaceholder: tInquiry('message_placeholder'),
                cancel: tInquiry('cancel'),
                done: tInquiry('done'),
                submit: tInquiry('submit'),
                success: tInquiry('success'),
                error: tInquiry('error'),
                honeypotLabel: tInquiry('honeypot_label'),
              }}
            />
          </div>
        </div>

        {/* Similar products */}
        {similar.length > 0 && (
          <div className="border-t border-neutral-200 pb-10 pt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-[18px] font-bold text-neutral-900">
                {t('similar_title')}
              </h2>
              {categorySlug && (
                <Link
                  href={`/catalog?category=${categorySlug}`}
                  locale={locale}
                  className="text-[13px] font-semibold text-brand hover:underline"
                >
                  {t('view_all_similar')}
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
              {similar.map((p) => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  name={lf(p as Record<string, unknown>, 'name', locale)}
                  slug={p.slug ?? ''}
                  price={p.price != null ? Number(p.price) : null}
                  priceOnRequest={p.price_on_request ?? true}
                  primaryImageId={p.products_images[0]?.cloudinary_public_id ?? null}
                  categoryName={
                    p.categories ? lf(p.categories as Record<string, unknown>, 'name', locale) : null
                  }
                  brandName={
                    p.brands ? lf(p.brands as Record<string, unknown>, 'name', locale) : null
                  }
                  inStock={p.in_stock ?? false}
                  locale={locale}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  )
}

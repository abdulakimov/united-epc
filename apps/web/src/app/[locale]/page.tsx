import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { lf } from '@/lib/locale'
import { getBanners, getBrands, getCategories } from '@/lib/catalog'
import { getFeaturedProducts } from '@/lib/products'
import { BannerCarousel } from '@/components/home/banner-carousel'
import { BrandMarquee } from '@/components/home/brand-marquee'
import { CategoryCard } from '@/components/catalog/category-card'
import { ProductCard } from '@/components/catalog/product-card'
import type { Metadata } from 'next'
import { alts } from '@/lib/seo'

export const revalidate = 3600

interface HomePageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params
  return {
    title: locale === 'ru'
      ? 'UNITED EPC — каталог промышленного оборудования'
      : 'UNITED EPC — sanoat uskunalari katalogi',
    description: locale === 'ru'
      ? 'Надёжный партнёр по промышленному оборудованию и запчастям. 10 000+ товаров для нефтегаза, энергетики и промышленности.'
      : "Sanoat uskunalari va ehtiyot qismlar bo'yicha ishonchli hamkor. Neft-gaz, energetika va sanoat uchun 10 000+ mahsulot.",
    alternates: alts(locale, ''),
  }
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params
  const lang = locale === 'ru' ? 'ru' : 'uz'

  const [t, banners, categories, brands, featured] = await Promise.all([
    getTranslations({ locale, namespace: 'home' }),
    getBanners(),
    getCategories(),
    getBrands(),
    getFeaturedProducts(8),
  ])

  return (
    <div className="bg-neutral-50">
      <div className="mx-auto max-w-[1200px] px-5">

        {/* ── Banner carousel ────────────────────────────────────────────── */}
        <div className="pt-5">
          <BannerCarousel
            banners={banners}
            locale={locale}
            slideCatalogLabel={t('slide_cta_catalog')}
            slideInquiryLabel={t('slide_cta_inquiry')}
          />
        </div>

        {/* Categories */}
        {categories.length > 0 && (
          <section className="py-10 sm:py-14">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-[22px] font-bold tracking-tight text-dark sm:text-2xl">
                {t('categories_title')}
              </h2>
              <Link
                href="/catalog"
                locale={locale}
                className="text-sm font-semibold text-dark transition-colors hover:text-brand"
              >
                {t('view_all_categories')}
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
              {categories.slice(0, 6).map((cat) => (
                <CategoryCard
                  key={cat.id}
                  name={lf(cat as Record<string, unknown>, 'name', locale)}
                  slug={cat.slug ?? ''}
                  imageId={cat.image_public_id}
                  icon={cat.icon}
                  locale={locale}
                />
              ))}
            </div>
          </section>
        )}

        {/* Brands marquee */}
        {brands.length > 0 && (
          <section className="pb-10 sm:pb-14">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-[22px] font-bold tracking-tight text-dark sm:text-2xl">
                {t('brands_title')}
              </h2>
              <Link
                href="/brands"
                locale={locale}
                className="text-sm font-semibold text-dark transition-colors hover:text-brand"
              >
                {t('view_all_brands')}
              </Link>
            </div>
            <BrandMarquee brands={brands} locale={locale} />
          </section>
        )}

        {/* Featured products */}
        {featured.length > 0 && (
          <section className="pb-10 sm:pb-14">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-[22px] font-bold tracking-tight text-dark sm:text-2xl">
                {t('featured_title')}
              </h2>
              <Link
                href="/catalog"
                locale={locale}
                className="text-sm font-semibold text-dark transition-colors hover:text-brand"
              >
                {t('view_all_products')}
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {featured.map((product) => {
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
                    brandName={
                      product.brands
                        ? lf(product.brands as Record<string, unknown>, 'name', locale)
                        : null
                    }
                    inStock={product.in_stock ?? false}
                    locale={locale}
                  />
                )
              })}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}

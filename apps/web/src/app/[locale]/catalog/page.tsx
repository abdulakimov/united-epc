import { getTranslations } from 'next-intl/server'
import { SearchX } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import { lf } from '@/lib/locale'
import { getCategories, getBrands } from '@/lib/catalog'
import { getProducts } from '@/lib/products'
import { CatalogSidebar } from '@/components/catalog/catalog-sidebar'
import { MobileFilterBar } from '@/components/catalog/mobile-filter-bar'
import { CatalogToolbar } from '@/components/catalog/catalog-toolbar'
import { CatalogPagination } from '@/components/catalog/catalog-pagination'
import { ProductListItem } from '@/components/catalog/product-list-item'
import { ProductCard } from '@/components/catalog/product-card'
import type { CatalogFilters } from '@/lib/catalog-url'
import type { Metadata } from 'next'
import { alts } from '@/lib/seo'

// Not force-dynamic: searchParams keep the page dynamically rendered, but the
// data fetches (getProducts/getCategories/getBrands) are cached + tag-revalidated.
export const revalidate = 3600

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: locale === 'ru' ? 'Каталог — UNITED EPC' : 'Katalog — UNITED EPC',
    description: locale === 'ru'
      ? 'Полный каталог промышленного оборудования: измерительные приборы, электрооборудование, датчики, насосы и другое.'
      : "Sanoat uskunalari to'liq katalogi: o'lchov asboblari, elektr jihozlari, datchiklar, nasoslar va boshqalar.",
    alternates: alts(locale, '/catalog'),
  }
}

interface CatalogPageProps {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function str(v: string | string[] | undefined): string | undefined {
  return typeof v === 'string' ? v : undefined
}

export default async function CatalogPage({ params, searchParams }: CatalogPageProps) {
  const { locale } = await params
  const sp = await searchParams

  const category = str(sp.category)
  const brand = str(sp.brand)
  const inStock = sp.inStock === '1'
  const search = str(sp.search)
  const sort = (str(sp.sort) ?? 'default') as 'default' | 'newest'
  const view = str(sp.view) ?? 'list'
  const page = Math.max(1, Number(str(sp.page) ?? '1') || 1)

  const filters: CatalogFilters = { category, brand, inStock: inStock || undefined, search, sort: sort === 'default' ? undefined : sort, view: view === 'list' ? undefined : view, page }

  const [t, categories, brands, result] = await Promise.all([
    getTranslations({ locale, namespace: 'catalog' }),
    getCategories(),
    getBrands(),
    getProducts({ categorySlug: category, brandSlug: brand, inStock: inStock || undefined, search, sortBy: sort, page, pageSize: 24 }),
  ])

  const sidebarLabels = {
    filterCategories: t('filter_categories'),
    filterBrands: t('filter_brands'),
    filterAvailability: t('filter_availability'),
    allCategories: t('all_categories'),
    allBrands: t('all_brands'),
    inStockLabel: t('in_stock_label'),
    clearFilters: t('clear_filters'),
  }

  const toolbarLabels = {
    resultsFound: t('results_found', { count: result.total }),
    sortDefault: t('sort_default'),
    sortNewest: t('sort_newest'),
    viewList: t('view_list'),
    viewGrid: t('view_grid'),
  }

  const activeCategory = category ? categories.find((c) => c.slug === category) : undefined
  const pageTitle = activeCategory
    ? lf(activeCategory as Record<string, unknown>, 'name', locale)
    : t('breadcrumb')

  return (
    <div className="bg-neutral-50">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-5">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 py-3 text-[12px] text-neutral-400">
          <Link href="/" locale={locale} className="hover:text-brand">
            {locale === 'ru' ? 'Главная' : 'Bosh sahifa'}
          </Link>
          <span>/</span>
          <span className="text-neutral-600">{t('breadcrumb')}</span>
          {activeCategory && (
            <>
              <span>/</span>
              <span className="max-w-[55vw] truncate text-neutral-600">
                {lf(activeCategory as Record<string, unknown>, 'name', locale)}
              </span>
            </>
          )}
        </nav>

        <h1 className="mb-3 text-xl font-bold text-neutral-900">{pageTitle}</h1>

        <div className="grid grid-cols-1 gap-5 pb-10 lg:grid-cols-[260px_1fr]">
          {/* Sidebar — desktop only */}
          <div className="hidden lg:block">
            <CatalogSidebar
              categories={categories}
              brands={brands}
              filters={filters}
              locale={locale}
              labels={sidebarLabels}
            />
          </div>

          {/* Main */}
          <div className="min-w-0">
            {/* Mobile filter trigger (hidden on desktop) */}
            <div className="mb-3 lg:hidden">
              <MobileFilterBar
                categories={categories}
                brands={brands}
                filters={filters}
                locale={locale}
                labels={sidebarLabels}
              />
            </div>

            <CatalogToolbar
              currentSort={sort}
              currentView={view}
              locale={locale}
              labels={toolbarLabels}
            />

            {result.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-neutral-200 bg-white py-16 text-center">
                <SearchX className="mb-3 size-10 text-neutral-300" />
                <p className="text-[15px] font-semibold text-neutral-900">{t('no_products')}</p>
                <p className="mt-1 text-[13px] text-neutral-400">{t('no_products_hint')}</p>
                <Link
                  href="/catalog"
                  locale={locale}
                  className="mt-4 inline-flex h-9 items-center rounded-lg bg-brand px-4 text-[13px] font-semibold text-white transition-colors hover:bg-brand-hover"
                >
                  {t('clear_filters')}
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile: always a 2-column card grid (the list view is desktop-only) */}
                <div className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 ${view === 'grid' ? 'lg:grid-cols-3 lg:gap-4' : 'lg:hidden'}`}>
                  {result.items.map((product, i) => (
                    <ProductCard
                      key={product.id}
                      id={product.id}
                      name={lf(product as Record<string, unknown>, 'name', locale)}
                      slug={product.slug ?? ''}
                      price={product.price != null ? Number(product.price) : null}
                      priceOnRequest={product.price_on_request ?? true}
                      priority={i < 4}
                      primaryImageId={product.products_images[0]?.cloudinary_public_id ?? null}
                      categoryName={product.categories ? lf(product.categories as Record<string, unknown>, 'name', locale) : null}
                      brandName={product.brands ? lf(product.brands as Record<string, unknown>, 'name', locale) : null}
                      inStock={product.in_stock ?? false}
                      locale={locale}
                    />
                  ))}
                </div>

                {/* Desktop list view (default) */}
                {view !== 'grid' && (
                  <div className="hidden flex-col gap-2 lg:flex">
                    {result.items.map((product) => (
                      <ProductListItem
                        key={product.id}
                        id={product.id}
                        name={lf(product as Record<string, unknown>, 'name', locale)}
                        slug={product.slug ?? ''}
                        sku={product.sku}
                        primaryImageId={product.products_images[0]?.cloudinary_public_id ?? null}
                        categoryName={product.categories ? lf(product.categories as Record<string, unknown>, 'name', locale) : null}
                        brandName={product.brands ? lf(product.brands as Record<string, unknown>, 'name', locale) : null}
                        inStock={product.in_stock ?? false}
                        locale={locale}
                        inquiryLabel={t('inquiry_btn')}
                        skuPrefix={t('sku_prefix')}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            <CatalogPagination
              page={page}
              totalPages={result.totalPages}
              filters={filters}
              locale={locale}
              prevLabel={t('prev')}
              nextLabel={t('next')}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

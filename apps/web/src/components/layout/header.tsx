import { Menu } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import Image from 'next/image'

import { Link } from '@/i18n/navigation'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { LanguageSwitcher } from './language-switcher'
import { HeaderSearch } from './header-search'
import { GeneralInquiryButton } from './general-inquiry-button'
import { HeaderCategoryBar } from './header-category-bar'

interface HeaderProps {
  phone: string
  email?: string
  address: string
  workingHours?: string
  categories: Array<{
    id: string
    name_uz: string | null
    name_ru: string | null
    slug: string | null
  }>
  locale: string
}

function catName(cat: HeaderProps['categories'][number], locale: string) {
  return (locale === 'ru' ? cat.name_ru : cat.name_uz) ?? ''
}

export async function Header({
  phone,
  email,
  address,
  workingHours,
  categories,
  locale,
}: HeaderProps) {
  const [t, common, tInquiry] = await Promise.all([
    getTranslations({ locale, namespace: 'header' }),
    getTranslations({ locale, namespace: 'common' }),
    getTranslations({ locale, namespace: 'inquiry' }),
  ])
  const topCategories = categories.slice(0, 8)
  const hasCategories = topCategories.length > 0
  const navLinks = [
    { href: '/brands', label: t('brands') },
    { href: '/about', label: t('about') },
    { href: '/contact', label: t('contact') },
  ]

  return (
    <header className="sticky top-0 z-40">
      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div className="flex h-9 items-center bg-dark">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-5">
          <span className="min-w-0 truncate text-xs text-white/55">{address}</span>
          <div className="flex shrink-0 items-center gap-5">
            {phone && (
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                className="text-xs text-white/55 transition-colors hover:text-white/85"
              >
                {phone}
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="hidden text-xs text-white/55 transition-colors hover:text-white/85 sm:block"
              >
                {email}
              </a>
            )}
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* ── Main header ──────────────────────────────────────────────────── */}
      <div className="flex h-[60px] items-center border-b border-neutral-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1200px] items-center gap-3 px-5">
          {/* Logo */}
          <Link href="/" locale={locale} className="mr-1 flex shrink-0 items-center no-underline">
            <Image
              src="/logo.png"
              alt="UNITED EPC"
              width={140}
              height={48}
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>

          {/* Catalog button — desktop only */}
          <Link
            href="/catalog"
            locale={locale}
            className="hidden h-[38px] shrink-0 items-center gap-1.5 rounded bg-brand px-4 font-display text-[13px] font-semibold text-white transition-colors hover:bg-brand-hover sm:flex"
          >
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            {t('catalog')}
          </Link>

          {/* Search bar — desktop */}
          <div className="hidden flex-1 sm:flex">
            <HeaderSearch placeholder={t('search_placeholder')} locale={locale} />
          </div>

          {/* Phone — large screens */}
          {phone && (
            <a
              href={`tel:${phone.replace(/\s/g, '')}`}
              className="hidden shrink-0 font-display text-[15px] font-semibold text-dark transition-colors hover:text-brand lg:block"
            >
              {phone}
            </a>
          )}

          {/* Inquiry button */}
          <GeneralInquiryButton
            label={t('inquiry')}
            className="hidden h-[38px] shrink-0 items-center rounded bg-dark px-4 text-[13px] font-semibold text-white transition-colors hover:bg-dark-hover md:flex"
            labels={{
              title: t('inquiry_cta'),
              name: tInquiry('name'),
              namePlaceholder: tInquiry('name_placeholder'),
              phone: tInquiry('phone'),
              phonePlaceholder: tInquiry('phone_placeholder'),
              email: tInquiry('email'),
              company: tInquiry('company'),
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

          {/* Mobile hamburger */}
          <div className="ml-auto md:hidden">
            <Sheet>
              <SheetTrigger className="flex size-10 items-center justify-center rounded border border-neutral-200">
                <Menu className="size-5" />
                <span className="sr-only">{t('menu')}</span>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>
                    <Image
                      src="/logo.png"
                      alt="UNITED EPC"
                      width={120}
                      height={40}
                      className="h-8 w-auto object-contain"
                    />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-4 px-4 py-4">
                  <HeaderSearch placeholder={t('search_placeholder')} locale={locale} />
                  <nav className="flex flex-col gap-3">
                    <Link
                      href="/catalog"
                      locale={locale}
                      className="block -mx-2 rounded-md px-2 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-50 hover:text-brand"
                    >
                      {t('catalog')}
                    </Link>
                    {navLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        locale={locale}
                        className="block -mx-2 rounded-md px-2 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-50 hover:text-brand"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                  {hasCategories && (
                    <nav className="flex flex-col gap-3 border-t border-neutral-100 pt-3">
                      {topCategories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/catalog/${cat.slug}`}
                          locale={locale}
                          className="block -mx-2 rounded-md px-2 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 hover:text-brand"
                        >
                          {catName(cat, locale)}
                        </Link>
                      ))}
                    </nav>
                  )}
                  <div className="border-t border-neutral-100 pt-3">
                    <LanguageSwitcher />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* ── Category bar — desktop only ──────────────────────────────────── */}
      <div className="hidden sm:block">
        <HeaderCategoryBar
          categories={categories}
          locale={locale}
          allProductsLabel={t('allProducts')}
        />
      </div>
    </header>
  )
}

export type { HeaderProps }

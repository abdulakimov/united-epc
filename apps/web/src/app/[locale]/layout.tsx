import type { Metadata } from "next"
import { NextIntlClientProvider } from "next-intl"
import { getMessages } from "next-intl/server"
import { notFound } from "next/navigation"

import { bodyFont, displayFont } from "@/lib/fonts"
import { cn } from "@/lib/utils"
import { routing } from "@/i18n/routing"
import { getCategories, getSettings } from "@/lib/catalog"
import { lf } from "@/lib/locale"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"

interface LocaleLayoutProps {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://unitedepc.uz'

  return {
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: {
        'uz': `${siteUrl}/uz`,
        'ru': `${siteUrl}/ru`,
      },
    },
    openGraph: {
      locale: locale === 'ru' ? 'ru_RU' : 'uz_UZ',
      alternateLocale: locale === 'ru' ? ['uz_UZ'] : ['ru_RU'],
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params

  if (!routing.locales.includes(locale as "uz" | "ru")) {
    notFound()
  }

  const [messages, categories, settings] = await Promise.all([
    getMessages(),
    getCategories(),
    getSettings(),
  ])

  const phone = settings?.phone ?? "+998 71 200 00 00"
  const email = settings?.email ?? "info@unitedepc.uz"
  const address = lf(
    (settings ?? {}) as Record<string, unknown>,
    "address",
    locale,
  ) || "Toshkent"
  const workingHours = lf(
    (settings ?? {}) as Record<string, unknown>,
    "working_hours",
    locale,
  ) || "Dush-Shanba: 09:00-18:00"

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn("h-full antialiased", displayFont.variable)}
    >
      <body className={cn("flex min-h-full flex-col", bodyFont.className)}>
        <NextIntlClientProvider messages={messages} locale={locale}>
          <Header
            phone={phone}
            email={email}
            address={address}
            workingHours={workingHours}
            categories={categories}
            locale={locale}
          />
          <main className="flex-1">{children}</main>
          <Footer
            phone={phone}
            email={email}
            address={address}
            {...(settings?.telegram ? { telegram: settings.telegram } : {})}
            {...(settings?.instagram ? { instagram: settings.instagram } : {})}
            workingHours={workingHours}
            categories={categories}
            locale={locale}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

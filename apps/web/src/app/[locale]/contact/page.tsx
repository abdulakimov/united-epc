import { type Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Phone, Mail, MapPin, Clock } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import { getSettings } from '@/lib/catalog'
import { lf } from '@/lib/locale'
import { ContactForm } from '@/components/contact/contact-form'
import { alts } from '@/lib/seo'

export const revalidate = 3600

interface PageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'pages' })
  return {
    title: t('contact_title'),
    description: t('contact_meta'),
    alternates: alts(locale, '/contact'),
  }
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params

  const [t, tInquiry, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'pages' }),
    getTranslations({ locale, namespace: 'inquiry' }),
    getSettings(),
  ])

  const phone = settings?.phone ?? '+998 71 200 00 00'
  const phoneSecondary = settings?.phone_secondary ?? null
  const email = settings?.email ?? 'info@unitedepc.uz'
  const address = settings
    ? (lf(settings as Record<string, unknown>, 'address', locale) || '')
    : ''
  const workingHours = settings
    ? (lf(settings as Record<string, unknown>, 'working_hours', locale) || '')
    : ''
  const telegram = settings?.telegram ?? null
  const instagram = settings?.instagram ?? null

  const contactItems = [
    {
      icon: Phone,
      label: t('contact_phone'),
      value: phone,
      href: `tel:${phone.replace(/\s/g, '')}`,
      secondary: phoneSecondary,
      secondaryHref: phoneSecondary ? `tel:${phoneSecondary.replace(/\s/g, '')}` : null,
    },
    {
      icon: Mail,
      label: t('contact_email'),
      value: email,
      href: `mailto:${email}`,
      secondary: null,
      secondaryHref: null,
    },
    {
      icon: MapPin,
      label: t('contact_address'),
      value: address || (locale === 'ru' ? 'Ташкент, Узбекистан' : 'Toshkent, O\'zbekiston'),
      href: null,
      secondary: null,
      secondaryHref: null,
    },
    {
      icon: Clock,
      label: t('contact_hours'),
      value: workingHours || (locale === 'ru' ? 'Пн–Пт: 09:00–18:00' : 'Du–Ju: 09:00–18:00'),
      href: null,
      secondary: null,
      secondaryHref: null,
    },
  ]

  return (
    <div className="min-h-screen bg-neutral-50 py-10">
      <div className="mx-auto max-w-[1200px] px-5">

        {/* ── Breadcrumb ──────────────────────────────────────────────── */}
        <nav className="flex items-center gap-1.5 py-3 text-[12px] text-neutral-400">
          <Link href="/" locale={locale} className="transition-colors hover:text-brand">
            {locale === 'ru' ? 'Главная' : 'Bosh sahifa'}
          </Link>
          <span>/</span>
          <span className="text-neutral-700">{t('contact_title')}</span>
        </nav>

        <h1 className="mb-8 font-display text-[28px] font-bold text-dark md:text-[32px]">
          {t('contact_title')}
        </h1>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

          {/* ── Left: contact info ──────────────────────────────────────── */}
          <div className="lg:col-span-2">

            {/* Contact cards */}
            <div className="mb-6 space-y-3">
              {contactItems.map(({ icon: Icon, label, value, href, secondary, secondaryHref }) => (
                <div
                  key={label}
                  className="flex items-start gap-4 rounded-xl bg-white p-5 shadow-sm"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10">
                    <Icon className="size-5 text-brand" />
                  </div>
                  <div className="min-w-0">
                    <div className="mb-0.5 text-[12px] font-semibold uppercase tracking-wide text-neutral-400">
                      {label}
                    </div>
                    {href ? (
                      <a
                        href={href}
                        className="block text-[15px] font-semibold text-dark transition-colors hover:text-brand"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="text-[15px] font-semibold text-dark">{value}</p>
                    )}
                    {secondary && secondaryHref && (
                      <a
                        href={secondaryHref}
                        className="mt-0.5 block text-[13px] text-neutral-500 transition-colors hover:text-brand"
                      >
                        {secondary}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Social links */}
            {(telegram || instagram) && (
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <div className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-neutral-400">
                  {locale === 'ru' ? 'Мы в соцсетях' : 'Ijtimoiy tarmoqlar'}
                </div>
                <div className="flex gap-3">
                  {telegram && (
                    <a
                      href={
                        telegram.startsWith('http') ? telegram : `https://t.me/${telegram.replace('@', '')}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-lg bg-[#229ED9]/10 px-4 py-2.5 text-[13px] font-semibold text-[#229ED9] transition-colors hover:bg-[#229ED9]/20"
                    >
                      <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248-1.97 9.289c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.833.932z" />
                      </svg>
                      Telegram
                    </a>
                  )}
                  {instagram && (
                    <a
                      href={
                        instagram.startsWith('http')
                          ? instagram
                          : `https://instagram.com/${instagram.replace('@', '')}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-lg bg-pink-50 px-4 py-2.5 text-[13px] font-semibold text-pink-600 transition-colors hover:bg-pink-100"
                    >
                      <svg className="size-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                      Instagram
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ── Right: inquiry form ──────────────────────────────────────── */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="mb-1 font-display text-[20px] font-bold text-dark">
                {t('contact_form_title')}
              </h2>
              <p className="mb-6 text-[14px] text-neutral-500">
                {t('contact_form_subtitle')}
              </p>
              <ContactForm
                labels={{
                  name: tInquiry('name'),
                  namePlaceholder: tInquiry('name_placeholder'),
                  phone: tInquiry('phone'),
                  phonePlaceholder: tInquiry('phone_placeholder'),
                  email: tInquiry('email'),
                  company: tInquiry('company'),
                  message: tInquiry('message'),
                  messagePlaceholder: tInquiry('message_placeholder'),
                  submit: tInquiry('submit'),
                  sendAnother: locale === 'ru' ? 'Отправить ещё' : 'Yana yuborish',
                  success: t('contact_success'),
                  error: t('contact_error'),
                  honeypotLabel: tInquiry('honeypot_label'),
                }}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

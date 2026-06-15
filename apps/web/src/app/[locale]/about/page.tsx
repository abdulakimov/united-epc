import { type Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Award, Truck, Headphones, ShieldCheck, Phone, Mail } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import { getSettings, getPageBySlug } from '@/lib/catalog'
import { lf } from '@/lib/locale'
import { alts } from '@/lib/seo'

export const revalidate = 3600

interface PageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'pages' })
  return {
    title: t('about_title'),
    description: t('about_meta'),
    alternates: alts(locale, '/about'),
  }
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params

  const [t, settings, page] = await Promise.all([
    getTranslations({ locale, namespace: 'pages' }),
    getSettings(),
    getPageBySlug('about'),
  ])

  const aboutShort =
    settings ? (lf(settings as Record<string, unknown>, 'about_short', locale) || '') : ''

  const pageContent =
    page ? (lf(page as Record<string, unknown>, 'content', locale) || '') : ''

  const phone = settings?.phone ?? '+998 71 200 00 00'
  const email = settings?.email ?? 'info@unitedepc.uz'

  const advantages = [
    {
      icon: ShieldCheck,
      title: t('about_adv1_title'),
      text: t('about_adv1_text'),
    },
    {
      icon: Truck,
      title: t('about_adv2_title'),
      text: t('about_adv2_text'),
    },
    {
      icon: Headphones,
      title: t('about_adv3_title'),
      text: t('about_adv3_text'),
    },
    {
      icon: Award,
      title: t('about_adv4_title'),
      text: t('about_adv4_text'),
    },
  ]

  return (
    <div className="min-h-screen bg-neutral-50 py-10">
      <div className="mx-auto max-w-[1200px] px-5">

        {/* ── Breadcrumb ──────────────────────────────────────────────── */}
        <nav className="mb-6 flex items-center gap-1.5 text-xs text-neutral-500">
          <Link href="/" locale={locale} className="hover:text-brand transition-colors">
            {locale === 'ru' ? 'Главная' : 'Bosh sahifa'}
          </Link>
          <span>/</span>
          <span className="text-neutral-700">{t('about_title')}</span>
        </nav>

        {/* ── Hero banner ─────────────────────────────────────────────── */}
        <div className="mb-8 overflow-hidden rounded-2xl bg-dark px-5 py-10 sm:px-8 sm:py-14 md:px-12">
          <div className="max-w-[620px]">
            <div className="mb-4 inline-block rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">
              UNITED EPC
            </div>
            <h1 className="mb-4 font-display text-[28px] font-bold leading-snug text-white md:text-[38px]">
              {t('about_title')}
            </h1>
            <p className="text-[15px] leading-relaxed text-white/70">
              {aboutShort || t('about_meta')}
            </p>
          </div>
        </div>

        {/* ── Rich page content from DB ────────────────────────────────── */}
        {pageContent && (
          <div
            className="prose prose-neutral mb-8 max-w-none rounded-2xl bg-white p-8 shadow-sm"
            dangerouslySetInnerHTML={{ __html: pageContent }}
          />
        )}

        {/* ── Advantages grid ─────────────────────────────────────────── */}
        <section className="mb-8">
          <h2 className="mb-6 font-display text-[22px] font-bold text-dark">
            {t('about_why_title')}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-xl bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-brand/10">
                  <Icon className="size-5 text-brand" />
                </div>
                <h3 className="mb-2 font-display text-[15px] font-bold text-dark">{title}</h3>
                <p className="text-[13px] leading-relaxed text-neutral-500">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Stats strip ─────────────────────────────────────────────── */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { value: '10 000+', label: locale === 'ru' ? 'Товаров в каталоге' : 'Mahsulot katalogda' },
            { value: '100+', label: locale === 'ru' ? 'Брендов-партнёров' : 'Hamkor brend' },
            { value: '5+', label: locale === 'ru' ? 'Лет на рынке' : 'Yillik tajriba' },
            { value: '1000+', label: locale === 'ru' ? 'Довольных клиентов' : 'Mamnun mijoz' },
          ].map(({ value, label }) => (
            <div key={label} className="rounded-xl bg-white p-6 text-center shadow-sm">
              <div className="mb-1 font-display text-[28px] font-bold text-brand">{value}</div>
              <div className="text-[13px] text-neutral-500">{label}</div>
            </div>
          ))}
        </div>

        {/* ── Contact quick info ───────────────────────────────────────── */}
        <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-display text-[18px] font-bold text-dark">
            {locale === 'ru' ? 'Контакты' : 'Aloqa'}
          </h2>
          <div className="flex flex-wrap gap-6">
            {phone && (
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                className="flex items-center gap-2 text-[14px] text-neutral-700 hover:text-brand"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <Phone className="size-4 text-brand" />
                </span>
                {phone}
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 text-[14px] text-neutral-700 hover:text-brand"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <Mail className="size-4 text-brand" />
                </span>
                {email}
              </a>
            )}
          </div>
        </div>

        {/* ── CTA ─────────────────────────────────────────────────────── */}
        <div className="rounded-2xl border border-brand/20 bg-gradient-to-br from-brand/5 to-brand/10 px-8 py-10 text-center">
          <h3 className="mb-2 font-display text-[22px] font-bold text-dark">
            {t('about_cta_title')}
          </h3>
          <p className="mb-6 text-[14px] text-neutral-600">{t('about_cta_text')}</p>
          <Link
            href="/catalog"
            locale={locale}
            className="inline-flex items-center rounded-xl bg-brand px-7 py-3 text-[14px] font-bold text-white transition-colors hover:bg-brand/90"
          >
            {t('about_cta')}
          </Link>
        </div>

      </div>
    </div>
  )
}

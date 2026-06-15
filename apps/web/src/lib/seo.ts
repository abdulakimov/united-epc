import type { Metadata } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://unitedepc.uz'

/**
 * Build per-page canonical + hreflang alternates. Every page must set its own
 * (the [locale] layout no longer sets a blanket canonical, which previously
 * pointed every page at the locale root).
 *
 * @param locale current locale ('uz' | 'ru')
 * @param path   route path WITHOUT the locale prefix — '' for home,
 *               '/catalog', `/products/${slug}`, `/brands/${slug}`, etc.
 */
export function alts(locale: string, path = ''): Metadata['alternates'] {
  const lang = locale === 'ru' ? 'ru' : 'uz'
  const suffix = path && path !== '/' ? path : ''
  return {
    canonical: `${SITE_URL}/${lang}${suffix}`,
    languages: {
      uz: `${SITE_URL}/uz${suffix}`,
      ru: `${SITE_URL}/ru${suffix}`,
      'x-default': `${SITE_URL}/uz${suffix}`,
    },
  }
}

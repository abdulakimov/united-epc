import type { MetadataRoute } from 'next'

import { getCategories, getBrands } from '@/lib/catalog'
import { getAllProductSlugs } from '@/lib/products'

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://unitedepc.uz'
const LOCALES = ['uz', 'ru'] as const

function url(path: string, locale: string) {
  return `${BASE}/${locale}${path}`
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, brands, productSlugs] = await Promise.all([
    getCategories(),
    getBrands(),
    getAllProductSlugs(),
  ])

  const now = new Date()

  const entries: MetadataRoute.Sitemap = []

  // ── Static pages ──────────────────────────────────────────────────────────
  const staticPages = ['', '/catalog', '/brands', '/about', '/contact']

  for (const locale of LOCALES) {
    for (const page of staticPages) {
      entries.push({
        url: url(page, locale),
        lastModified: now,
        changeFrequency: page === '' ? 'daily' : 'weekly',
        priority: page === '' ? 1.0 : page === '/catalog' ? 0.9 : 0.7,
      })
    }
  }

  // ── Categories ────────────────────────────────────────────────────────────
  for (const cat of categories) {
    if (!cat.slug) continue
    for (const locale of LOCALES) {
      entries.push({
        url: url(`/catalog/${cat.slug}`, locale),
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.8,
      })
    }
  }

  // ── Brands ────────────────────────────────────────────────────────────────
  for (const brand of brands) {
    if (!brand.slug) continue
    for (const locale of LOCALES) {
      entries.push({
        url: url(`/brands/${brand.slug}`, locale),
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.7,
      })
    }
  }

  // ── Products ──────────────────────────────────────────────────────────────
  for (const slug of productSlugs) {
    if (!slug) continue
    for (const locale of LOCALES) {
      entries.push({
        url: url(`/products/${slug}`, locale),
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.8,
      })
    }
  }

  return entries
}

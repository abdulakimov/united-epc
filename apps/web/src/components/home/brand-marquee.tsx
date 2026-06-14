'use client'

import { CldImage } from '@/components/shared/cld-image'
import { Link } from '@/i18n/navigation'

interface Brand {
  id: string
  slug: string | null
  name_uz: string | null
  name_ru: string | null
  logo_url?: string | null
  logo_public_id?: string | null
}

interface BrandMarqueeProps {
  brands: Brand[]
  locale: string
}

export function BrandMarquee({ brands, locale }: BrandMarqueeProps) {
  if (brands.length === 0) return null

  const lang = locale === 'ru' ? 'ru' : 'uz'

  // Duplicate for seamless loop
  const doubled = [...brands, ...brands]

  return (
    <div className="relative overflow-hidden rounded border border-neutral-200 bg-white">
      {/* Fade edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent" />

      {/* Scrolling track */}
      <div
        className="flex w-max animate-brand-marquee items-center hover:[animation-play-state:paused]"
        style={{
          animationDuration: `${Math.max(18, brands.length * 3)}s`,
        }}
      >
        {doubled.map((brand, i) => (
          <Link
            key={`${brand.id}-${i}`}
            href={`/brands/${brand.slug}`}
            locale={locale}
            className="flex shrink-0 items-center justify-center border-r border-neutral-100 px-8 py-5 transition-opacity hover:opacity-100"
            style={{ minWidth: '140px' }}
          >
            {brand.logo_public_id ? (
              <CldImage
                publicId={brand.logo_public_id}
                alt={lang === 'ru' ? brand.name_ru ?? '' : brand.name_uz ?? ''}
                width={100}
                height={40}
                className="max-h-9 w-auto object-contain opacity-50 transition-opacity hover:opacity-100"
              />
            ) : (
              <span className="whitespace-nowrap font-display text-[13px] font-bold uppercase tracking-widest text-neutral-300 transition-colors hover:text-dark">
                {lang === 'ru' ? brand.name_ru : brand.name_uz}
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}

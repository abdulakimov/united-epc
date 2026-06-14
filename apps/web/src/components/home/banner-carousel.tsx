'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CldImage } from '@/components/shared/cld-image'
import { Link } from '@/i18n/navigation'

type Banner = {
  id: string
  title_uz: string | null
  title_ru: string | null
  subtitle_uz: string | null
  subtitle_ru: string | null
  image_url: string | null
  image_public_id: string | null
  link: string | null
  button_text_uz: string | null
  button_text_ru: string | null
}

interface BannerCarouselProps {
  banners: Banner[]
  locale: string
  slideCatalogLabel: string
  slideInquiryLabel: string
}

const GRADIENTS = [
  'linear-gradient(100deg, #2a2a2a 0%, #363636 60%, #404040 100%)',
  'linear-gradient(100deg, #1a2a3a 0%, #1e3248 60%, #243a56 100%)',
  'linear-gradient(100deg, #2a1a10 0%, #3a2010 60%, #4a2a14 100%)',
]

const DEFAULT_SLIDE = {
  title_uz: "Sanoat uskunalari va\nehtiyot qismlar",
  title_ru: "Промышленное\nоборудование",
  subtitle_uz: "Neft-gaz, energetika va sanoat korxonalari uchun sifatli uskunalar. 10,000+ mahsulot.",
  subtitle_ru: "Качественное оборудование для нефтегазовой, энергетики и промышленности. 10 000+ товаров.",
}

export function BannerCarousel({
  banners,
  locale,
  slideCatalogLabel,
  slideInquiryLabel,
}: BannerCarouselProps) {
  const lang = locale === 'ru' ? 'ru' : 'uz'
  const total = banners.length || 1
  const [current, setCurrent] = useState(0)

  const prev = useCallback(() => setCurrent((c) => (c - 1 + total) % total), [total])
  const next = useCallback(() => setCurrent((c) => (c + 1) % total), [total])

  useEffect(() => {
    if (total <= 1) return
    const id = setInterval(next, 5000)
    return () => clearInterval(id)
  }, [next, total])

  function getTitle(banner: Banner) {
    return (lang === 'ru' ? banner.title_ru : banner.title_uz) ?? ''
  }
  function getSubtitle(banner: Banner) {
    return (lang === 'ru' ? banner.subtitle_ru : banner.subtitle_uz) ?? ''
  }
  function getBtnText(banner: Banner) {
    return (lang === 'ru' ? banner.button_text_ru : banner.button_text_uz) ?? slideCatalogLabel
  }
  /** Strip locale prefix (/uz/… or /ru/…) so next-intl doesn't double it */
  function cleanLink(link: string | null): string {
    if (!link) return '/catalog'
    return link.replace(/^\/(uz|ru)(\/|$)/, '/') || '/'
  }

  const slides = banners.length > 0 ? banners : null

  return (
    <div className="relative h-[340px] overflow-hidden rounded-xl bg-[#2a2a2a]">
      {/* Track */}
      <div
        className="flex h-full transition-transform duration-[400ms] ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides ? (
          slides.map((banner, i) => (
            <div
              key={banner.id}
              className="relative flex h-full min-w-full shrink-0 items-center overflow-hidden"
              style={{ background: GRADIENTS[i % GRADIENTS.length] }}
            >
              {/* Right side image */}
              <div className="absolute right-0 top-0 h-full w-[55%]">
                {banner.image_public_id ? (
                  <CldImage
                    publicId={banner.image_public_id}
                    alt={getTitle(banner)}
                    fill
                    className="object-cover opacity-70"
                    priority={i === 0}
                    sizes="(max-width: 1200px) 55vw, 660px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-white/[0.04]">
                    <div className="flex h-[200px] w-[260px] items-center justify-center rounded-md bg-white/[0.08]">
                      <div className="h-[120px] w-[120px] rounded-md bg-white/10" />
                    </div>
                  </div>
                )}
              </div>

              {/* Left content */}
              <div className="relative z-10 max-w-[520px] px-10">
                <span className="mb-4 inline-block rounded bg-brand px-3 py-[3px] text-[11px] font-bold uppercase tracking-[0.5px] text-white">
                  {lang === 'ru' ? 'Официальный поставщик' : "Rasmiy ta'minotchi"}
                </span>
                <h2 className="mb-3 whitespace-pre-line font-display text-[36px] font-bold leading-[1.2] text-white">
                  {getTitle(banner) || (lang === 'ru' ? DEFAULT_SLIDE.title_ru : DEFAULT_SLIDE.title_uz)}
                </h2>
                <p className="mb-6 max-w-[380px] text-sm leading-relaxed text-white/60">
                  {getSubtitle(banner) || (lang === 'ru' ? DEFAULT_SLIDE.subtitle_ru : DEFAULT_SLIDE.subtitle_uz)}
                </p>
                <div className="flex items-center gap-3">
                  <Link
                    href={cleanLink(banner.link) as '/catalog'}
                    locale={locale}
                    className="flex h-10 items-center rounded bg-brand px-6 font-display text-[13px] font-bold text-white transition-colors hover:bg-brand-hover"
                  >
                    {getBtnText(banner)}
                  </Link>
                  <Link
                    href="/contact"
                    locale={locale}
                    className="flex h-10 items-center rounded border border-white/30 px-5 text-[13px] font-semibold text-white/80 transition-colors hover:bg-white/10"
                  >
                    {slideInquiryLabel}
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          /* Fallback default slide */
          <div
            className="relative flex h-full min-w-full shrink-0 items-center overflow-hidden"
            style={{ background: GRADIENTS[0] }}
          >
            <div className="absolute right-0 top-0 h-full w-[55%]">
              <div className="flex h-full w-full items-center justify-center bg-white/[0.04]">
                <div className="flex h-[200px] w-[260px] items-center justify-center rounded-md bg-white/[0.08]">
                  <div className="h-[120px] w-[120px] rounded-md bg-white/10" />
                </div>
              </div>
            </div>
            <div className="relative z-10 max-w-[520px] px-10">
              <span className="mb-4 inline-block rounded bg-brand px-3 py-[3px] text-[11px] font-bold uppercase tracking-[0.5px] text-white">
                {lang === 'ru' ? 'Официальный поставщик' : "Rasmiy ta'minotchi"}
              </span>
              <h2 className="mb-3 font-display text-[36px] font-bold leading-[1.2] text-white">
                {lang === 'ru'
                  ? <>Промышленное<br />оборудование</>
                  : <>Sanoat uskunalari va<br />ehtiyot <em className="not-italic text-brand">qismlar</em></>
                }
              </h2>
              <p className="mb-6 max-w-[380px] text-sm leading-relaxed text-white/60">
                {lang === 'ru' ? DEFAULT_SLIDE.subtitle_ru : DEFAULT_SLIDE.subtitle_uz}
              </p>
              <div className="flex items-center gap-3">
                <Link
                  href="/catalog"
                  locale={locale}
                  className="flex h-10 items-center rounded bg-brand px-6 font-display text-[13px] font-bold text-white transition-colors hover:bg-brand-hover"
                >
                  {slideCatalogLabel}
                </Link>
                <Link
                  href="/contact"
                  locale={locale}
                  className="flex h-10 items-center rounded border border-white/30 px-5 text-[13px] font-semibold text-white/80 transition-colors hover:bg-white/10"
                >
                  {slideInquiryLabel}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dots — centered bottom */}
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-2 border-0 p-0 transition-all ${
              i === current ? 'w-6 rounded bg-brand' : 'w-2 rounded-full bg-white/35'
            }`}
          />
        ))}
      </div>

      {/* Arrows — bottom right, away from text */}
      {total > 1 && (
        <div className="absolute bottom-3 right-6 z-10 flex items-center gap-2">
          <button
            onClick={prev}
            className="flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.12] backdrop-blur-sm transition-colors hover:bg-white/[0.22]"
            aria-label="Oldingi"
          >
            <ChevronLeft className="size-4 text-white" />
          </button>
          <button
            onClick={next}
            className="flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.12] backdrop-blur-sm transition-colors hover:bg-white/[0.22]"
            aria-label="Keyingi"
          >
            <ChevronRight className="size-4 text-white" />
          </button>
        </div>
      )}
    </div>
  )
}

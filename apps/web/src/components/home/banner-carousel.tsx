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
  const [paused, setPaused] = useState(false)
  const [timerKey, setTimerKey] = useState(0)

  const prev = useCallback(() => setCurrent((c) => (c - 1 + total) % total), [total])
  const next = useCallback(() => setCurrent((c) => (c + 1) % total), [total])
  const resetTimer = useCallback(() => setTimerKey((k) => k + 1), [])

  const goTo = useCallback((i: number) => { setCurrent(i); resetTimer() }, [resetTimer])
  const handlePrev = useCallback(() => { prev(); resetTimer() }, [prev, resetTimer])
  const handleNext = useCallback(() => { next(); resetTimer() }, [next, resetTimer])

  useEffect(() => {
    if (total <= 1 || paused) return
    const id = setInterval(next, 5000)
    return () => clearInterval(id)
  }, [next, total, paused, timerKey])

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
    <div
      className="relative h-[200px] w-full overflow-hidden rounded-xl bg-[#2a2a2a] sm:h-[340px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides — absolute positioned so width = 100% of banner always */}
      {slides ? (
        slides.map((banner, i) => (
          <div
            key={banner.id}
            className="absolute inset-0 flex items-center overflow-hidden transition-transform duration-[400ms] ease-in-out"
            style={{
              background: GRADIENTS[i % GRADIENTS.length],
              transform: `translateX(${(i - current) * 100}%)`,
            }}
          >
            {/* Right side image — only rendered when present so the gradient fills otherwise */}
            {banner.image_public_id && (
              <div className="absolute right-0 top-0 hidden h-full w-[45%] sm:block">
                <CldImage
                  publicId={banner.image_public_id}
                  alt={getTitle(banner)}
                  fill
                  className="object-cover opacity-70"
                  priority={i === 0}
                  sizes="(max-width: 1200px) 45vw, 540px"
                />
              </div>
            )}

            {/* Left content */}
            <div className="relative z-10 max-w-full px-4 sm:max-w-[480px] sm:px-6">
              <span className="mb-1.5 inline-block rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.5px] text-white sm:mb-3 sm:text-[11px]">
                {lang === 'ru' ? 'Официальный поставщик' : "Rasmiy ta'minotchi"}
              </span>
              <h2 className="mb-1.5 whitespace-pre-line font-display text-[18px] font-bold leading-tight tracking-tight text-white sm:mb-3 sm:text-[28px]">
                {getTitle(banner) || (lang === 'ru' ? DEFAULT_SLIDE.title_ru : DEFAULT_SLIDE.title_uz)}
              </h2>
              <p className="mb-1.5 line-clamp-2 text-[12px] leading-snug text-white/60 sm:mb-4 sm:text-[13px]">
                {getSubtitle(banner) || (lang === 'ru' ? DEFAULT_SLIDE.subtitle_ru : DEFAULT_SLIDE.subtitle_uz)}
              </p>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href={cleanLink(banner.link) as '/catalog'}
                  locale={locale}
                  className="flex h-9 items-center rounded bg-brand px-4 font-display text-[13px] font-bold text-white transition-colors hover:bg-brand-hover"
                >
                  {getBtnText(banner)}
                </Link>
                <Link
                  href="/contact"
                  locale={locale}
                  className="hidden h-5 items-center rounded border border-white/30 px-2 text-[9px] font-semibold text-white/80 transition-colors hover:bg-white/10 sm:flex sm:h-9 sm:px-5 sm:text-[13px]"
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
          className="absolute inset-0 flex items-center overflow-hidden"
          style={{ background: GRADIENTS[0] }}
        >
          <div className="relative z-10 max-w-full px-4 sm:max-w-[480px] sm:px-6">
            <span className="mb-1.5 inline-block rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.5px] text-white sm:mb-3 sm:text-[11px]">
              {lang === 'ru' ? 'Официальный поставщик' : "Rasmiy ta'minotchi"}
            </span>
            <h2 className="mb-1.5 whitespace-pre-line font-display text-[18px] font-bold leading-tight tracking-tight text-white sm:mb-3 sm:text-[28px]">
              {lang === 'ru'
                ? <>Промышленное<br />оборудование</>
                : <>Sanoat uskunalari va<br />ehtiyot <em className="not-italic text-brand">qismlar</em></>
              }
            </h2>
            <p className="mb-1.5 line-clamp-2 text-[12px] leading-snug text-white/60 sm:mb-4 sm:text-[13px]">
              {lang === 'ru' ? DEFAULT_SLIDE.subtitle_ru : DEFAULT_SLIDE.subtitle_uz}
            </p>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                href="/catalog"
                locale={locale}
                className="flex h-9 items-center rounded bg-brand px-4 font-display text-[13px] font-bold text-white transition-colors hover:bg-brand-hover"
              >
                {slideCatalogLabel}
              </Link>
              <Link
                href="/contact"
                locale={locale}
                className="hidden h-5 items-center rounded border border-white/30 px-2 text-[9px] font-semibold text-white/80 transition-colors hover:bg-white/10 sm:flex sm:h-9 sm:px-5 sm:text-[13px]"
              >
                {slideInquiryLabel}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Dots — centered bottom */}
      <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center">
        {Array.from({ length: total }).map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
            className="flex h-6 items-center rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <span
              className={`h-1.5 transition-all ${
                i === current ? 'w-4 rounded bg-brand' : 'w-1.5 rounded-full bg-white/35'
              }`}
            />
          </button>
        ))}
      </div>

      {/* Arrows — bottom right */}
      {total > 1 && (
        <div className="absolute bottom-2 right-3 z-10 hidden items-center gap-1 sm:flex">
          <button
            onClick={handlePrev}
            className="flex size-8 items-center justify-center rounded-full border border-white/20 bg-white/[0.12] backdrop-blur-sm transition-colors hover:bg-white/[0.22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            aria-label="Oldingi"
          >
            <ChevronLeft className="size-3 text-white" />
          </button>
          <button
            onClick={handleNext}
            className="flex size-8 items-center justify-center rounded-full border border-white/20 bg-white/[0.12] backdrop-blur-sm transition-colors hover:bg-white/[0.22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            aria-label="Keyingi"
          >
            <ChevronRight className="size-3 text-white" />
          </button>
        </div>
      )}
    </div>
  )
}

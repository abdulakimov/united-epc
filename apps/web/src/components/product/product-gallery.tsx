'use client'

import { useState } from 'react'
import { CldImage } from '@/components/shared/cld-image'

interface GalleryImage {
  publicId: string | null
  alt: string
}

interface ProductGalleryProps {
  images: GalleryImage[]
  productName: string
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [active, setActive] = useState(0)
  const current = images[active]
  const initial = productName.trim().charAt(0).toUpperCase()

  return (
    <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      {/* Main image */}
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-neutral-100 bg-neutral-50">
        {current?.publicId ? (
          <CldImage
            publicId={current.publicId}
            alt={current.alt || productName}
            fill
            watermark
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain p-6 transition-transform duration-300 hover:scale-105"
            priority
          />
        ) : (
          <div className="flex size-24 items-center justify-center rounded-xl bg-brand-light font-display text-3xl font-bold text-brand">
            {initial}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-2.5">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={`relative h-[52px] w-[68px] shrink-0 overflow-hidden rounded border-[1.5px] bg-neutral-50 transition-colors ${
                i === active
                  ? 'border-brand ring-1 ring-brand'
                  : 'border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {img.publicId ? (
                <CldImage
                  publicId={img.publicId}
                  alt={img.alt || productName}
                  fill
                  sizes="68px"
                  className="object-contain p-1"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-neutral-100 text-xs font-bold text-neutral-400">
                  {initial}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

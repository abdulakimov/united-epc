'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { Link } from '@/i18n/navigation'

interface Cat {
  id: string
  name_uz: string | null
  name_ru: string | null
  slug: string | null
}

interface HeaderCategoryBarProps {
  categories: Cat[]
  locale: string
  allProductsLabel: string
}

const MAX_VISIBLE = 7

export function HeaderCategoryBar({ categories, locale, allProductsLabel }: HeaderCategoryBarProps) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const visible = categories.slice(0, MAX_VISIBLE)
  const overflow = categories.slice(MAX_VISIBLE)

  function catName(cat: Cat) {
    return (locale === 'ru' ? cat.name_ru : cat.name_uz) ?? ''
  }

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  if (categories.length === 0) {
    return (
      <div className="sticky top-0 z-40 flex h-10 border-b border-neutral-200 bg-white">
        <nav className="mx-auto flex h-full w-full max-w-[1200px] items-center px-5">
          <Link
            href="/catalog"
            locale={locale}
            className="flex h-full items-center px-4 text-[13px] font-medium text-neutral-600 hover:text-brand"
          >
            {allProductsLabel}
          </Link>
        </nav>
      </div>
    )
  }

  return (
    <div className="sticky top-0 z-40 flex h-10 border-b border-neutral-200 bg-white">
      <nav className="mx-auto flex h-full w-full max-w-[1200px] items-center gap-0 px-5">

        {/* Visible categories */}
        {visible.map((cat) => (
          <Link
            key={cat.id}
            href={`/catalog?category=${cat.slug}`}
            locale={locale}
            className="flex h-full shrink-0 items-center border-b-2 border-transparent px-3.5 text-[12.5px] font-medium text-neutral-600 transition-colors hover:border-brand hover:text-brand"
          >
            {catName(cat)}
          </Link>
        ))}

        {/* "Ko'proq" dropdown */}
        {overflow.length > 0 && (
          <div ref={dropdownRef} className="relative ml-auto flex h-full shrink-0 items-center">
            <button
              onClick={() => setOpen((v) => !v)}
              className={`flex h-full items-center gap-1 border-b-2 px-3.5 text-[12.5px] font-medium transition-colors ${
                open
                  ? 'border-brand text-brand'
                  : 'border-transparent text-neutral-500 hover:border-brand hover:text-brand'
              }`}
            >
              {locale === 'ru' ? 'Ещё' : 'Ko\'proq'}
              <ChevronDown className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
              <div className="absolute right-0 top-full z-50 min-w-[200px] rounded-b border border-t-0 border-neutral-200 bg-white shadow-md">
                {overflow.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/catalog?category=${cat.slug}`}
                    locale={locale}
                    onClick={() => setOpen(false)}
                    className="flex items-center px-4 py-2.5 text-[12.5px] text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-brand"
                  >
                    {catName(cat)}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </nav>
    </div>
  )
}

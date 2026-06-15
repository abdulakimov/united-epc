'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, X, Search } from 'lucide-react'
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
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const visible = categories.slice(0, MAX_VISIBLE)
  const overflow = categories.slice(MAX_VISIBLE)

  function catName(cat: Cat) {
    return (locale === 'ru' ? cat.name_ru : cat.name_uz) ?? ''
  }

  const filtered = query.trim()
    ? overflow.filter(c => catName(c).toLowerCase().includes(query.toLowerCase()))
    : overflow

  function openModal() {
    setQuery('')
    setOpen(true)
  }

  function closeModal() {
    setOpen(false)
    setQuery('')
  }

  // Focus input when modal opens
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 50)
      return () => clearTimeout(t)
    }
  }, [open])

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeModal()
    }
    if (open) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // Prevent body scroll when modal open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (categories.length === 0) {
    return (
      <div className="z-40 flex h-10 border-b border-neutral-200 bg-white">
        <nav className="mx-auto flex h-full w-full max-w-[1200px] items-center px-5">
          <Link href="/catalog" locale={locale}
            className="flex h-full items-center px-4 text-[13px] font-medium text-neutral-600 hover:text-brand">
            {allProductsLabel}
          </Link>
        </nav>
      </div>
    )
  }

  return (
    <>
      <div className="z-40 flex h-10 border-b border-neutral-200 bg-white">
        <nav className="mx-auto flex h-full w-full max-w-[1200px] items-center gap-0 overflow-x-auto px-4 [scrollbar-width:none] sm:px-5 [&::-webkit-scrollbar]:hidden">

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

          {/* "Ko'proq" → opens search popup */}
          {overflow.length > 0 && (
            <button
              onClick={openModal}
              className="flex h-full shrink-0 items-center gap-1 border-b-2 border-transparent px-3.5 text-[12.5px] font-medium text-neutral-500 transition-colors hover:border-brand hover:text-brand"
            >
              {locale === 'ru' ? 'Ещё' : "Ko'proq"}
              <ChevronDown className="size-3.5" />
            </button>
          )}
        </nav>
      </div>

      {/* Search popup modal */}
      {open && (
        <div
          className="fixed inset-0 z-[200] flex items-start justify-center bg-black/40 pt-[80px]"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
        >
          <div className="mx-4 w-full max-w-[520px] overflow-hidden rounded-xl bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3">
              <Search className="size-4 shrink-0 text-neutral-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={locale === 'ru' ? 'Поиск категории...' : 'Kategoriya qidirish...'}
                className="min-w-0 flex-1 text-[14px] text-neutral-800 outline-none placeholder:text-neutral-400"
              />
              <button onClick={closeModal} className="shrink-0 rounded p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
                <X className="size-4" />
              </button>
            </div>

            {/* Category list */}
            <div className="max-h-[400px] overflow-y-auto py-2">
              {filtered.length === 0 ? (
                <p className="px-4 py-6 text-center text-[13px] text-neutral-400">
                  {locale === 'ru' ? 'Ничего не найдено' : 'Hech narsa topilmadi'}
                </p>
              ) : (
                filtered.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/catalog?category=${cat.slug}`}
                    locale={locale}
                    onClick={closeModal}
                    className="flex items-center px-4 py-2.5 text-[13px] text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-brand focus-visible:bg-neutral-50 focus-visible:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40"
                  >
                    {catName(cat)}
                  </Link>
                ))
              )}
            </div>

            {/* Footer count */}
            <div className="border-t border-neutral-100 px-4 py-2.5 text-[11px] text-neutral-400">
              {filtered.length} {locale === 'ru' ? 'категори' : 'kategoriya'}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

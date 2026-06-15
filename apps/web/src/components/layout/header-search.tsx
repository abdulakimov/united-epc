'use client'

import { Search } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from '@/i18n/navigation'

interface HeaderSearchProps {
  placeholder: string
  locale: string
}

export function HeaderSearch({ placeholder }: HeaderSearchProps) {
  const router = useRouter()
  const [value, setValue] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = value.trim()
    if (!q) return
    router.push(`/catalog?search=${encodeURIComponent(q)}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-[38px] flex-1 overflow-hidden rounded border border-neutral-200 bg-white transition-colors focus-within:border-brand"
    >
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 border-none bg-transparent px-3 text-base text-neutral-900 outline-none placeholder:text-neutral-400 sm:text-[13px]"
      />
      <button
        type="submit"
        aria-label="Qidirish"
        className="flex items-center justify-center bg-brand px-3.5 transition-colors hover:bg-brand-hover"
      >
        <Search className="size-4 text-white" />
      </button>
    </form>
  )
}

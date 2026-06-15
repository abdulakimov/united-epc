"use client"

import { ChevronDown, Check } from "lucide-react"
import { useLocale } from "next-intl"
import ReactCountryFlag from "react-country-flag"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { usePathname, useRouter } from "@/i18n/navigation"

type AppLocale = "uz" | "ru"

const LOCALES: { value: AppLocale; label: string; fullName: string; countryCode: string }[] = [
  { value: "uz", label: "UZ", fullName: "O'zbek", countryCode: "UZ" },
  { value: "ru", label: "RU", fullName: "Русский", countryCode: "RU" },
]

export function LanguageSwitcher() {
  const locale = useLocale() as AppLocale
  const pathname = usePathname()
  const router = useRouter()

  const current = LOCALES.find((l) => l.value === locale) ?? LOCALES[0]!

  function switchLocale(next: AppLocale) {
    if (next !== locale) router.replace(pathname, { locale: next })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded px-2.5 py-2 text-xs font-semibold text-white/80 outline-none ring-0 transition-colors hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white"
        >
          <ReactCountryFlag
            countryCode={current.countryCode}
            svg
            style={{ width: "16px", height: "12px", borderRadius: "2px" }}
            aria-label={current.fullName}
          />
          <span className="tracking-wide">{current.label}</span>
          <ChevronDown className="size-3 opacity-60" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className="min-w-[148px] rounded-md border border-neutral-200 bg-white p-1 shadow-lg"
      >
        {LOCALES.map((item) => (
          <DropdownMenuItem
            key={item.value}
            onClick={() => switchLocale(item.value)}
            className="flex cursor-pointer items-center gap-2.5 rounded px-3 py-2 text-sm text-neutral-700 outline-none transition-colors hover:bg-brand-light hover:text-neutral-900 focus:bg-brand-light focus:text-neutral-900"
          >
            <ReactCountryFlag
              countryCode={item.countryCode}
              svg
              style={{ width: "18px", height: "13px", borderRadius: "2px" }}
              aria-label={item.fullName}
            />
            <span className="flex-1 font-medium">{item.fullName}</span>
            {locale === item.value && (
              <Check className="size-3.5 text-brand" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Tag,
  Images,
  FileText,
  Settings,
  Inbox,
  Users,
  LogOut,
} from 'lucide-react'

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Mahsulotlar', icon: Package },
  { href: '/admin/categories', label: 'Kategoriyalar', icon: FolderTree },
  { href: '/admin/brands', label: 'Brendlar', icon: Tag },
  { href: '/admin/banners', label: 'Bannerlar', icon: Images },
  { href: '/admin/pages', label: 'Sahifalar', icon: FileText },
  { href: '/admin/settings', label: 'Sozlamalar', icon: Settings },
  { href: '/admin/inquiries', label: "So'rovlar", icon: Inbox },
  { href: '/admin/users', label: 'Foydalanuvchilar', icon: Users },
]

export function AdminSidebar({ userName }: { userName: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function logout() {
    await fetch('/api/auth', { method: 'DELETE' })
    router.replace('/admin/login')
    router.refresh()
  }

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-neutral-200 bg-white">
      <div className="border-b border-neutral-200 px-5 py-4">
        <p className="font-display text-lg font-bold text-dark">
          UNITED <span className="text-brand">EPC</span>
        </p>
        <p className="text-[11px] uppercase tracking-wide text-neutral-400">Admin</p>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {NAV.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-brand-light text-brand'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-neutral-200 p-3">
        <div className="mb-2 px-2">
          <p className="truncate text-xs font-medium text-neutral-700">{userName}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="size-4" />
          Chiqish
        </button>
      </div>
    </aside>
  )
}

import type { ComponentType } from 'react'
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Tag,
  Images,
  FileText,
  Inbox,
  Settings,
  Users,
  History,
} from 'lucide-react'

export type AdminRole = 'owner' | 'admin' | 'editor'

export interface NavItem {
  href: string
  label: string
  icon: ComponentType<{ className?: string }>
  exact?: boolean
  /** If set, only these roles see the item. Absent = everyone. */
  roles?: AdminRole[]
  /** Dynamic badge source. */
  badgeKey?: 'inquiries'
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    items: [{ href: '/admin', label: 'Boshqaruv paneli', icon: LayoutDashboard, exact: true }],
  },
  {
    label: 'Katalog',
    items: [
      { href: '/admin/products', label: 'Mahsulotlar', icon: Package },
      { href: '/admin/categories', label: 'Kategoriyalar', icon: FolderTree },
      { href: '/admin/brands', label: 'Brendlar', icon: Tag },
    ],
  },
  {
    label: 'Kontent',
    items: [
      { href: '/admin/banners', label: 'Bannerlar', icon: Images },
      { href: '/admin/pages', label: 'Sahifalar', icon: FileText },
    ],
  },
  {
    label: 'CRM',
    items: [{ href: '/admin/inquiries', label: "So'rovlar", icon: Inbox, badgeKey: 'inquiries' }],
  },
  {
    label: 'Tizim',
    items: [
      { href: '/admin/activity', label: 'Faollik', icon: History, roles: ['owner', 'admin'] },
      { href: '/admin/settings', label: 'Sozlamalar', icon: Settings, roles: ['owner', 'admin'] },
      { href: '/admin/users', label: 'Foydalanuvchilar', icon: Users, roles: ['owner', 'admin'] },
    ],
  },
]

/** Filter nav by role and flatten for search/command use. */
export function visibleGroups(role: AdminRole): NavGroup[] {
  return NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((it) => !it.roles || it.roles.includes(role)),
  })).filter((g) => g.items.length > 0)
}

export function isActive(pathname: string, item: NavItem): boolean {
  return item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(item.href + '/')
}

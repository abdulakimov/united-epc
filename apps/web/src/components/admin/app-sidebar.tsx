'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { visibleGroups, isActive, type AdminRole } from './nav-config'

interface AppSidebarProps {
  role: AdminRole
  inquiriesCount?: number
  collapsed?: boolean
  onNavigate?: () => void
}

export function AppSidebar({ role, inquiriesCount = 0, collapsed = false, onNavigate }: AppSidebarProps) {
  const pathname = usePathname()
  const groups = visibleGroups(role)

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className={cn('flex h-14 shrink-0 items-center border-b border-border', collapsed ? 'justify-center px-0' : 'px-4')}>
        <Link href="/admin" onClick={() => onNavigate?.()} className="flex items-center">
          {collapsed ? (
            <Image src="/logo.png" alt="UNITED EPC" width={32} height={32} className="size-8 object-contain dark:brightness-0 dark:invert" />
          ) : (
            <Image src="/logo.png" alt="UNITED EPC" width={130} height={40} className="h-8 w-auto object-contain dark:brightness-0 dark:invert" />
          )}
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
        {groups.map((g, i) => (
          <div key={i}>
            {g.label && !collapsed && (
              <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-muted-foreground/60 uppercase">
                {g.label}
              </p>
            )}
            <div className="space-y-0.5">
              {g.items.map((it) => {
                const active = isActive(pathname, it)
                const Icon = it.icon
                const badge = it.badgeKey === 'inquiries' && inquiriesCount > 0 ? inquiriesCount : null
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    onClick={() => onNavigate?.()}
                    title={collapsed ? it.label : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group/nav relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      collapsed && 'justify-center px-0',
                      active
                        ? 'bg-brand/10 text-brand'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                    )}
                  >
                    <Icon className="size-4.5 shrink-0" />
                    {!collapsed && <span className="flex-1 truncate">{it.label}</span>}
                    {badge != null && (
                      <span
                        className={cn(
                          'flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white',
                          collapsed && 'absolute top-1 right-1 h-4 min-w-4 px-1 text-[9px]',
                        )}
                      >
                        {badge}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  )
}

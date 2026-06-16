'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Menu, PanelLeft, PanelLeftClose, Search, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ThemeToggle } from './theme-toggle'
import { AppSidebar } from './app-sidebar'
import { CommandMenu, openCommandMenu } from './command-menu'
import { visibleGroups, isActive, type AdminRole } from './nav-config'

interface AdminShellProps {
  children: ReactNode
  userName: string
  userEmail: string
  role: AdminRole
  inquiriesCount: number
}

function deriveTitle(pathname: string, role: AdminRole): string {
  for (const g of visibleGroups(role)) {
    for (const it of g.items) {
      if (isActive(pathname, it)) return it.label
    }
  }
  return 'Admin'
}

function initials(s: string): string {
  const t = s.trim()
  if (!t) return 'A'
  const parts = t.split(/[\s@.]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || t[0]!.toUpperCase()
}

export function AdminShell({ children, userName, userEmail, role, inquiriesCount }: AdminShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('admin:sidebar-collapsed') === '1') setCollapsed(true)
  }, [])

  function toggleCollapse() {
    setCollapsed((c) => {
      const next = !c
      localStorage.setItem('admin:sidebar-collapsed', next ? '1' : '0')
      return next
    })
  }

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  async function logout() {
    await fetch('/api/auth', { method: 'DELETE' })
    router.replace('/admin/login')
    router.refresh()
  }

  const title = deriveTitle(pathname, role)

  return (
    <div className="flex min-h-screen bg-background">
      <CommandMenu role={role} />

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 border-r border-border bg-sidebar transition-[width] duration-200 lg:block',
          collapsed ? 'w-16' : 'w-60',
        )}
      >
        <AppSidebar role={role} inquiriesCount={inquiriesCount} collapsed={collapsed} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/80 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-5">
          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menyu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0" showCloseButton={false}>
              <SheetTitle className="sr-only">Navigatsiya</SheetTitle>
              <AppSidebar role={role} inquiriesCount={inquiriesCount} onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>

          {/* Desktop collapse */}
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            onClick={toggleCollapse}
            aria-label="Yon panelni yig‘ish"
          >
            {collapsed ? <PanelLeft className="size-4.5" /> : <PanelLeftClose className="size-4.5" />}
          </Button>

          <p className="truncate text-sm font-semibold text-foreground">{title}</p>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={openCommandMenu}
              className="hidden items-center gap-2 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted sm:flex"
            >
              <Search className="size-3.5" />
              Qidirish
              <kbd className="rounded border border-border bg-background px-1 text-[10px]">⌘K</kbd>
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="sm:hidden"
              onClick={openCommandMenu}
              aria-label="Qidirish"
            >
              <Search className="size-4" />
            </Button>

            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Hisob">
                  <span className="flex size-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                    {initials(userName || userEmail)}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-52">
                <div className="px-2 py-1.5">
                  <p className="truncate text-sm font-medium text-foreground">{userName || 'Admin'}</p>
                  <p className="truncate text-xs text-muted-foreground">{userEmail}</p>
                  <span className="mt-1.5 inline-flex rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {role}
                  </span>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={logout}>
                  <LogOut className="size-4" /> Chiqish
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1">
          {/* Full-width content so data tables use all available horizontal space. */}
          <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  )
}

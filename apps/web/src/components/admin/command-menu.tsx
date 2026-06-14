'use client'

import { useCallback, useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Command } from 'cmdk'
import { Dialog, VisuallyHidden } from 'radix-ui'
import { Search, Plus, Sparkles, Sun, Moon, Monitor, Package, Loader2 } from 'lucide-react'
import { visibleGroups, type AdminRole } from './nav-config'
import { searchProducts } from '@/lib/actions/products'

const OPEN_EVENT = 'admin:open-command'

const STATUS_LABEL: Record<string, string> = {
  draft: 'Qoralama',
  published: 'Chop etilgan',
  archived: 'Arxiv',
}

/** Programmatically open the palette from anywhere (e.g. the top-bar button). */
export function openCommandMenu() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

export function CommandMenu({ role }: { role: AdminRole }) {
  const router = useRouter()
  const { setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<{ id: string; name: string; status: string }[]>([])
  const [searching, setSearching] = useState(false)
  const groups = visibleGroups(role)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    function onOpen() {
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_EVENT, onOpen)
    }
  }, [])

  // Reset on close.
  useEffect(() => {
    if (!open) {
      setQuery('')
      setResults([])
      setSearching(false)
    }
  }, [open])

  // Debounced server-side product search.
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      setSearching(false)
      return
    }
    setSearching(true)
    let active = true
    const t = setTimeout(async () => {
      const res = await searchProducts(q)
      if (!active) return
      setResults(res.ok ? res.data : [])
      setSearching(false)
    }, 200)
    return () => {
      active = false
      clearTimeout(t)
    }
  }, [query])

  const run = useCallback((fn: () => void) => {
    setOpen(false)
    fn()
  }, [])

  const q = query.trim().toLowerCase()
  const match = (label: string) => q === '' || label.toLowerCase().includes(q)

  const actions = [
    { label: 'Yangi mahsulot', icon: Plus, href: '/admin/products/new' },
    { label: 'AI bilan import qilish', icon: Sparkles, href: '/admin/products/import' },
  ].filter((a) => match(a.label))

  const navGroups = groups
    .map((g) => ({ label: g.label, items: g.items.filter((it) => match(it.label)) }))
    .filter((g) => g.items.length > 0)

  const themeItems = [
    { label: 'Yorug‘ mavzu', icon: Sun, fn: () => setTheme('light') },
    { label: 'Tungi mavzu', icon: Moon, fn: () => setTheme('dark') },
    { label: 'Tizim mavzusi', icon: Monitor, fn: () => setTheme('system') },
  ].filter((t) => match(t.label))

  const anyVisible =
    actions.length > 0 || navGroups.length > 0 || themeItems.length > 0 || results.length > 0 || searching

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <Dialog.Content className="fixed top-[14%] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
          <VisuallyHidden.Root>
            <Dialog.Title>Buyruqlar paneli</Dialog.Title>
          </VisuallyHidden.Root>
          <Command
            loop
            shouldFilter={false}
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
          >
            <div className="flex items-center gap-2 border-b border-border px-3">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <Command.Input
                autoFocus
                value={query}
                onValueChange={setQuery}
                placeholder="Mahsulot qidirish yoki buyruq…"
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
                ESC
              </kbd>
            </div>
            <Command.List className="max-h-[60vh] overflow-y-auto p-2">
              {!anyVisible && (
                <div className="py-8 text-center text-sm text-muted-foreground">Hech narsa topilmadi</div>
              )}

              {/* Product search results */}
              {(results.length > 0 || (searching && q.length >= 2)) && (
                <Command.Group heading="Mahsulotlar">
                  {searching && results.length === 0 ? (
                    <div className="flex items-center gap-2 px-2 py-2 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" /> Qidirilmoqda…
                    </div>
                  ) : (
                    results.map((p) => (
                      <Command.Item
                        key={p.id}
                        value={`product-${p.id}`}
                        onSelect={() => run(() => router.push(`/admin/products/${p.id}`))}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-foreground outline-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                      >
                        <Package className="size-4 text-muted-foreground" />
                        <span className="min-w-0 flex-1 truncate">{p.name}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{STATUS_LABEL[p.status] ?? p.status}</span>
                      </Command.Item>
                    ))
                  )}
                </Command.Group>
              )}

              {actions.length > 0 && (
                <Command.Group heading="Amallar">
                  {actions.map((a) => (
                    <Item key={a.href} onSelect={() => run(() => router.push(a.href))} icon={a.icon}>
                      {a.label}
                    </Item>
                  ))}
                </Command.Group>
              )}

              {navGroups.map((g, gi) => (
                <Command.Group key={gi} heading={g.label ?? 'Sahifalar'}>
                  {g.items.map((it) => (
                    <Item key={it.href} onSelect={() => run(() => router.push(it.href))} icon={it.icon}>
                      {it.label}
                    </Item>
                  ))}
                </Command.Group>
              ))}

              {themeItems.length > 0 && (
                <Command.Group heading="Ko‘rinish">
                  {themeItems.map((t) => (
                    <Item key={t.label} onSelect={() => run(t.fn)} icon={t.icon}>
                      {t.label}
                    </Item>
                  ))}
                </Command.Group>
              )}
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Item({
  children,
  onSelect,
  icon: Icon,
}: {
  children: ReactNode
  onSelect: () => void
  icon: ComponentType<{ className?: string }>
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-foreground outline-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
    >
      <Icon className="size-4 text-muted-foreground" />
      {children}
    </Command.Item>
  )
}

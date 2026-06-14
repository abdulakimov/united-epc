'use client'

import { useCallback, useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Command } from 'cmdk'
import { Dialog, VisuallyHidden } from 'radix-ui'
import {
  Search,
  Plus,
  Sparkles,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react'
import { visibleGroups, type AdminRole } from './nav-config'

const OPEN_EVENT = 'admin:open-command'

/** Programmatically open the palette from anywhere (e.g. the top-bar button). */
export function openCommandMenu() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

export function CommandMenu({ role }: { role: AdminRole }) {
  const router = useRouter()
  const { setTheme } = useTheme()
  const [open, setOpen] = useState(false)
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

  const run = useCallback((fn: () => void) => {
    setOpen(false)
    fn()
  }, [])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <Dialog.Content className="fixed top-[14%] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
          <VisuallyHidden.Root>
            <Dialog.Title>Buyruqlar paneli</Dialog.Title>
          </VisuallyHidden.Root>
          <Command loop className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground">
            <div className="flex items-center gap-2 border-b border-border px-3">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <Command.Input
                autoFocus
                placeholder="Qidirish yoki buyruq…"
                className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
                ESC
              </kbd>
            </div>
            <Command.List className="max-h-[60vh] overflow-y-auto p-2">
              <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
                Hech narsa topilmadi
              </Command.Empty>

              <Command.Group heading="Amallar">
                <Item onSelect={() => run(() => router.push('/admin/products/new'))} icon={Plus}>
                  Yangi mahsulot
                </Item>
                <Item onSelect={() => run(() => router.push('/admin/products/import'))} icon={Sparkles}>
                  AI bilan import qilish
                </Item>
              </Command.Group>

              {groups.map((g, gi) => (
                <Command.Group key={gi} heading={g.label ?? 'Sahifalar'}>
                  {g.items.map((it) => (
                    <Item key={it.href} onSelect={() => run(() => router.push(it.href))} icon={it.icon}>
                      {it.label}
                    </Item>
                  ))}
                </Command.Group>
              ))}

              <Command.Group heading="Ko‘rinish">
                <Item onSelect={() => run(() => setTheme('light'))} icon={Sun}>
                  Yorug‘ mavzu
                </Item>
                <Item onSelect={() => run(() => setTheme('dark'))} icon={Moon}>
                  Tungi mavzu
                </Item>
                <Item onSelect={() => run(() => setTheme('system'))} icon={Monitor}>
                  Tizim mavzusi
                </Item>
              </Command.Group>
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

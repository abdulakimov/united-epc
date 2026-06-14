'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'

/**
 * Warns before leaving a dirty form.
 *  - `beforeunload` covers tab close / refresh / external navigation.
 *  - A capture-phase click listener intercepts in-app `<a>` navigation
 *    (sidebar, breadcrumb, command menu links) and routes it through a confirm.
 * Programmatic navigation (router.push after a successful save) is NOT
 * intercepted, so a saved form navigates away freely.
 */
export function UnsavedChangesGuard({ when }: { when: boolean }) {
  const router = useRouter()
  const [pendingHref, setPendingHref] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!when) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [when])

  React.useEffect(() => {
    if (!when) return
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const target = e.target as HTMLElement | null
      const anchor = target?.closest('a')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      const targetAttr = anchor.getAttribute('target')
      if (
        !href ||
        targetAttr === '_blank' ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:')
      ) {
        return
      }
      if (href === window.location.pathname) return
      e.preventDefault()
      e.stopPropagation()
      setPendingHref(href)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [when])

  return (
    <ConfirmDialog
      open={pendingHref !== null}
      onOpenChange={(o) => {
        if (!o) setPendingHref(null)
      }}
      title="Saqlanmagan o'zgarishlar"
      description="O'zgarishlar saqlanmagan — chiqsangiz yo'qoladi. Davom etamizmi?"
      confirmLabel="Saqlamasdan chiqish"
      cancelLabel="Qolish"
      destructive
      onConfirm={() => {
        const href = pendingHref
        setPendingHref(null)
        if (href) router.push(href)
      }}
    />
  )
}

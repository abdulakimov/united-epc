'use client'

import { useEffect } from 'react'

/** Bind ⌘S / Ctrl+S and ⌘Enter / Ctrl+Enter to submit the current form. */
export function useSubmitShortcut(onSubmit: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      if (e.key === 's' || e.key === 'S' || e.key === 'Enter') {
        e.preventDefault()
        onSubmit()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onSubmit, enabled])
}

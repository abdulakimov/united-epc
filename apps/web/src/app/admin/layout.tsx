import type { ReactNode } from 'react'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Minimal header */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-xs font-bold text-white">
            UE
          </div>
          <span className="text-sm font-semibold text-dark">Admin Panel</span>
          <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs text-neutral-500">
            UNITED EPC
          </span>
        </div>
      </header>

      {/* Page content */}
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  )
}

'use client'

import * as React from 'react'
import { useFormContext } from 'react-hook-form'
import { Sparkles, Loader2, X } from 'lucide-react'
import { toast } from 'sonner'
import { ICONS, CATEGORY_ICON_NAMES } from '@/components/catalog/category-icons'
import { suggestIconAction } from '@/lib/actions/category-icon'

// Icon field for the category form: shows the chosen icon, an "AI tanla" button
// (server action), and a manual visual picker. Stores the icon NAME in `icon`.
export function CategoryIconPicker() {
  const { watch, setValue } = useFormContext()
  const current = (watch('icon') as string) || ''
  const catName = (watch('name_uz') as string) || ''
  const [open, setOpen] = React.useState(false)
  const [pending, start] = React.useTransition()
  const Current = current && ICONS[current] ? ICONS[current] : null

  const aiPick = () => {
    if (!catName.trim()) {
      toast.error('Avval kategoriya nomini kiriting')
      return
    }
    start(async () => {
      const picked = await suggestIconAction(catName)
      if (picked) {
        setValue('icon', picked, { shouldDirty: true })
        toast.success(`AI tanladi: ${picked}`)
      } else {
        toast.error("Ikonka tanlab bo'lmadi")
      }
    })
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">Ikonka</label>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex size-12 items-center justify-center rounded-lg bg-brand/10 text-brand">
          {Current ? <Current className="size-6" strokeWidth={1.75} /> : <span className="text-xs text-muted-foreground">—</span>}
        </div>
        <span className="text-sm text-muted-foreground">{current || 'tanlanmagan'}</span>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={aiPick}
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-md border border-input bg-card px-3 py-1.5 text-sm font-medium hover:bg-accent disabled:opacity-50"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4 text-brand" />}
            AI tanla
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="rounded-md border border-input bg-card px-3 py-1.5 text-sm font-medium hover:bg-accent"
          >
            {open ? 'Yopish' : 'Tanlash'}
          </button>
          {current && (
            <button
              type="button"
              onClick={() => setValue('icon', '', { shouldDirty: true })}
              className="rounded-md border border-input bg-card p-1.5 text-muted-foreground hover:bg-accent"
              title="Tozalash"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>
      {open && (
        <div className="grid grid-cols-8 gap-1 rounded-lg border border-border bg-muted/30 p-2 sm:grid-cols-12">
          {CATEGORY_ICON_NAMES.map((n) => {
            const I = ICONS[n]
            const active = current === n
            return (
              <button
                key={n}
                type="button"
                title={n}
                onClick={() => {
                  setValue('icon', n, { shouldDirty: true })
                  setOpen(false)
                }}
                className={`flex aspect-square items-center justify-center rounded-md border transition-colors ${active ? 'border-brand bg-brand/10 text-brand' : 'border-transparent text-foreground hover:bg-accent'}`}
              >
                <I className="size-5" strokeWidth={1.75} />
              </button>
            )
          })}
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Bo'sh qoldirsangiz, saqlashda AI avtomatik tanlaydi. Rasm yuklasangiz — rasm ustun turadi.
      </p>
    </div>
  )
}

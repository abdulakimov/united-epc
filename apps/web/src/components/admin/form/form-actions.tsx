'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle } from 'lucide-react'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'
import { cn } from '@/lib/utils'

/**
 * Sticky form footer: dirty/saved indicator + ⌘S hint, Cancel (confirms when
 * dirty), and the primary Save button. The submit button stays a real
 * `type="submit"` so RHF validation runs on click and on ⌘S.
 */
export function FormActions({
  saving,
  isDirty,
  isEdit,
  error,
}: {
  saving: boolean
  isDirty: boolean
  isEdit: boolean
  error?: string
}) {
  const router = useRouter()
  const [confirmCancel, setConfirmCancel] = React.useState(false)

  function handleCancel() {
    if (isDirty && !saving) setConfirmCancel(true)
    else router.back()
  }

  return (
    <>
      <div className="sticky bottom-0 z-10 mt-1 flex flex-col gap-3 border-t border-border bg-background/80 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/65 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {isDirty ? (
            <>
              <span className="size-1.5 rounded-full bg-warning" />
              Saqlanmagan o'zgarishlar
            </>
          ) : (
            <>
              <span className="size-1.5 rounded-full bg-success" />
              {isEdit ? 'Saqlangan' : "O'zgarish yo'q"}
            </>
          )}
          <kbd className="ml-1 hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
            ⌘S
          </kbd>
        </div>

        <div className="flex items-center justify-end gap-3">
          {error && (
            <span className="flex items-center gap-1.5 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </span>
          )}
          <button
            type="button"
            onClick={handleCancel}
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            disabled={saving}
            className={cn(
              'rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-60',
            )}
          >
            {saving ? 'Saqlanmoqda…' : isEdit ? 'Saqlash' : 'Yaratish'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title="Saqlanmagan o'zgarishlar"
        description="O'zgarishlar saqlanmagan — chiqsangiz yo'qoladi. Davom etamizmi?"
        confirmLabel="Saqlamasdan chiqish"
        cancelLabel="Qolish"
        destructive
        onConfirm={() => {
          setConfirmCancel(false)
          router.back()
        }}
      />
    </>
  )
}

'use client'

import * as React from 'react'
import { Controller, useFormContext, type FieldErrors } from 'react-hook-form'
import { Combobox } from '@/components/admin/ui/combobox'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

export const inputCls =
  'h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-60'
export const labelCls = 'mb-1 block text-xs font-medium text-muted-foreground'
const errCls = 'mt-1 text-xs text-destructive'
const errBorder = 'border-destructive focus:border-destructive focus:ring-destructive/20'

function fieldError(errors: FieldErrors, name: string): string | undefined {
  const parts = name.split('.')
  let cur: unknown = errors
  for (const p of parts) {
    if (cur && typeof cur === 'object') cur = (cur as Record<string, unknown>)[p]
    else return undefined
  }
  const msg = (cur as { message?: unknown } | undefined)?.message
  return typeof msg === 'string' ? msg : undefined
}

/* ── Single-line text ───────────────────────────────────────────────────── */
export function TextField({
  name,
  label,
  required,
  placeholder,
  type = 'text',
  hint,
  className,
  onChangeValue,
  autoFocus,
  inputMode,
}: {
  name: string
  label?: string
  required?: boolean
  placeholder?: string
  type?: string
  hint?: string
  className?: string
  onChangeValue?: (v: string) => void
  autoFocus?: boolean
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
}) {
  const { register, formState } = useFormContext()
  const error = fieldError(formState.errors, name)
  const reg = register(name)
  return (
    <div className={className}>
      {label && (
        <label htmlFor={name} className={labelCls}>
          {label}
          {required && <span className="text-brand"> *</span>}
        </label>
      )}
      <input
        id={name}
        type={type}
        {...(placeholder !== undefined ? { placeholder } : {})}
        {...(inputMode !== undefined ? { inputMode } : {})}
        {...(autoFocus ? { autoFocus: true } : {})}
        aria-invalid={!!error}
        className={cn(inputCls, error && errBorder)}
        {...reg}
        onChange={(e) => {
          void reg.onChange(e)
          onChangeValue?.(e.target.value)
        }}
      />
      {hint && !error && <p className="mt-1 text-xs text-muted-foreground/70">{hint}</p>}
      {error && <p className={errCls}>{error}</p>}
    </div>
  )
}

/* ── Multi-line text ────────────────────────────────────────────────────── */
export function TextareaField({
  name,
  label,
  placeholder,
  rows = 4,
  className,
}: {
  name: string
  label?: string
  placeholder?: string
  rows?: number
  className?: string
}) {
  const { register, formState } = useFormContext()
  const error = fieldError(formState.errors, name)
  return (
    <div className={className}>
      {label && <label className={labelCls}>{label}</label>}
      <textarea
        rows={rows}
        {...(placeholder !== undefined ? { placeholder } : {})}
        aria-invalid={!!error}
        className={cn(inputCls, 'h-auto py-2', error && errBorder)}
        {...register(name)}
      />
      {error && <p className={errCls}>{error}</p>}
    </div>
  )
}

/* ── Bilingual UZ|RU tabbed field — both inputs stay mounted (registered) ── */
export function BilingualField({
  baseName,
  label,
  required,
  multiline = false,
  rows = 4,
  placeholderUz,
  placeholderRu,
}: {
  baseName: string
  label: string
  required?: boolean
  multiline?: boolean
  rows?: number
  placeholderUz?: string
  placeholderRu?: string
}) {
  const { register, formState } = useFormContext()
  const [lang, setLang] = React.useState<'uz' | 'ru'>('uz')
  const uzName = `${baseName}_uz`
  const ruName = `${baseName}_ru`
  const uzErr = fieldError(formState.errors, uzName)
  const ruErr = fieldError(formState.errors, ruName)
  const shownErr = lang === 'uz' ? uzErr : ruErr

  const fieldCls = cn(inputCls, multiline && 'h-auto py-2')

  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-muted-foreground">
          {label}
          {required && <span className="text-brand"> *</span>}
        </label>
        <div className="flex gap-0.5 rounded-md bg-muted p-0.5">
          {(['uz', 'ru'] as const).map((l) => {
            const hasErr = l === 'uz' ? uzErr : ruErr
            return (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={cn(
                  'flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold uppercase transition-colors',
                  lang === l ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {l}
                {hasErr && <span className="size-1.5 rounded-full bg-destructive" />}
              </button>
            )
          })}
        </div>
      </div>

      <div className={cn(lang !== 'uz' && 'hidden')}>
        {multiline ? (
          <textarea
            rows={rows}
            {...(placeholderUz !== undefined ? { placeholder: placeholderUz } : {})}
            aria-invalid={!!uzErr}
            className={cn(fieldCls, uzErr && errBorder)}
            {...register(uzName)}
          />
        ) : (
          <input
            {...(placeholderUz !== undefined ? { placeholder: placeholderUz } : {})}
            aria-invalid={!!uzErr}
            className={cn(fieldCls, uzErr && errBorder)}
            {...register(uzName)}
          />
        )}
      </div>
      <div className={cn(lang !== 'ru' && 'hidden')}>
        {multiline ? (
          <textarea
            rows={rows}
            {...(placeholderRu !== undefined ? { placeholder: placeholderRu } : {})}
            aria-invalid={!!ruErr}
            className={cn(fieldCls, ruErr && errBorder)}
            {...register(ruName)}
          />
        ) : (
          <input
            {...(placeholderRu !== undefined ? { placeholder: placeholderRu } : {})}
            aria-invalid={!!ruErr}
            className={cn(fieldCls, ruErr && errBorder)}
            {...register(ruName)}
          />
        )}
      </div>

      {shownErr && <p className={errCls}>{shownErr}</p>}
    </div>
  )
}

/* ── Combobox (Controller) ──────────────────────────────────────────────── */
export function ComboboxField({
  name,
  label,
  options,
  placeholder,
  searchPlaceholder,
  searchable,
  allowClear,
  clearLabel,
}: {
  name: string
  label?: string
  options: { value: string; label: string }[]
  placeholder?: string
  searchPlaceholder?: string
  searchable?: boolean
  allowClear?: boolean
  clearLabel?: string
}) {
  const { control, formState } = useFormContext()
  const error = fieldError(formState.errors, name)
  return (
    <div>
      {label && <label className={labelCls}>{label}</label>}
      <Controller
        control={control}
        name={name}
        render={({ field }) => {
          const cbProps = {
            value: (field.value as string) ?? '',
            onChange: (v: string) => field.onChange(v),
            options,
            ...(placeholder !== undefined ? { placeholder } : {}),
            ...(searchPlaceholder !== undefined ? { searchPlaceholder } : {}),
            ...(clearLabel !== undefined ? { clearLabel } : {}),
            ...(searchable !== undefined ? { searchable } : {}),
            ...(allowClear !== undefined ? { allowClear } : {}),
          }
          return <Combobox {...cbProps} />
        }}
      />
      {error && <p className={errCls}>{error}</p>}
    </div>
  )
}

/* ── Checkbox (Controller) ──────────────────────────────────────────────── */
export function CheckboxField({ name, label }: { name: string; label: string }) {
  const { control } = useFormContext()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
          <Checkbox checked={!!field.value} onCheckedChange={(v) => field.onChange(v === true)} />
          {label}
        </label>
      )}
    />
  )
}

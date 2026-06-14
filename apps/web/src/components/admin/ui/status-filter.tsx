'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Option {
  value: string
  label: string
}

interface StatusFilterProps {
  /** '' means "all". */
  value: string
  /** Receives '' for "all". */
  onChange: (value: string) => void
  options: Option[]
  allLabel?: string
  className?: string
}

const ALL = '__all__'

/** Styled (non-native) status filter used in admin list toolbars. */
export function StatusFilter({
  value,
  onChange,
  options,
  allLabel = 'Barcha status',
  className,
}: StatusFilterProps) {
  return (
    <Select value={value || ALL} onValueChange={(v) => onChange(v === ALL ? '' : v)}>
      <SelectTrigger size="sm" className={className ?? 'h-9 w-[160px]'}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

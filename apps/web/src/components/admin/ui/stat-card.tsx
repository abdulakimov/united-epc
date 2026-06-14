import * as React from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type Accent = 'brand' | 'success' | 'warning' | 'info' | 'destructive'

const accentMap: Record<Accent, string> = {
  brand: 'bg-brand-light text-brand',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  info: 'bg-info/10 text-info',
  destructive: 'bg-destructive/10 text-destructive',
}

interface StatCardProps {
  label: string
  value: React.ReactNode
  sub?: React.ReactNode
  icon?: React.ComponentType<{ className?: string }>
  href?: string
  accent?: Accent
  className?: string
}

/** Dashboard metric tile. Becomes a click-through link when `href` is set. */
export function StatCard({ label, value, sub, icon: Icon, href, accent = 'brand', className }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        {Icon && (
          <div className={cn('flex size-9 items-center justify-center rounded-lg', accentMap[accent])}>
            <Icon className="size-4.5" />
          </div>
        )}
        {href && (
          <ArrowUpRight className="size-4 text-muted-foreground/30 transition-colors group-hover/stat:text-brand" />
        )}
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground/70">{sub}</p>}
    </>
  )

  const base = 'group/stat block rounded-xl border border-border bg-card p-5 transition-all'
  if (href) {
    return (
      <Link href={href} className={cn(base, 'hover:border-brand/50 hover:shadow-sm', className)}>
        {body}
      </Link>
    )
  }
  return <div className={cn(base, className)}>{body}</div>
}

import * as React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DashboardCardProps {
  title: string
  /** Optional small caption under the title. */
  hint?: string
  /** Optional "see all" link rendered top-right. */
  href?: string
  hrefLabel?: string
  /** Custom top-right node (overrides href link). */
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}

/** Titled surface used across the dashboard (charts, lists, health). Server-safe. */
export function DashboardCard({
  title,
  hint,
  href,
  hrefLabel = 'Barchasi',
  action,
  children,
  className,
  bodyClassName,
}: DashboardCardProps) {
  return (
    <section className={cn('flex flex-col rounded-xl border border-border bg-card', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-foreground">{title}</h2>
          {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
        </div>
        {action ??
          (href && (
            <Link
              href={href}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand hover:underline"
            >
              {hrefLabel} <ArrowRight className="size-3.5" />
            </Link>
          ))}
      </div>
      <div className={cn('flex-1 p-5', bodyClassName)}>{children}</div>
    </section>
  )
}

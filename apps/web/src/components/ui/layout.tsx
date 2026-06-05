import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

type LayoutProps = {
  className?: string
  children: ReactNode
}

export function Container({ className, children }: LayoutProps) {
  return (
    <div className={cn("mx-auto max-w-7xl px-4 sm:px-6 lg:px-8", className)}>
      {children}
    </div>
  )
}

type SectionProps = LayoutProps & {
  size?: "sm" | "md" | "lg"
}

const sectionSizes = {
  sm: "py-6",
  md: "py-10",
  lg: "py-16",
} as const

export function Section({ size, className, children }: SectionProps) {
  return (
    <section
      className={cn(size ? sectionSizes[size] : "py-10 lg:py-16", className)}
    >
      {children}
    </section>
  )
}

type GridProps = LayoutProps & {
  cols?: 2 | 3 | 4
  gap?: "sm" | "md" | "lg"
}

const gridCols = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
} as const

const gridGaps = {
  sm: "gap-3",
  md: "gap-4",
  lg: "gap-6",
} as const

export function Grid({
  cols = 4,
  gap = "md",
  className,
  children,
}: GridProps) {
  return (
    <div className={cn("grid", gridCols[cols], gridGaps[gap], className)}>
      {children}
    </div>
  )
}

type PageHeaderProps = {
  title: string
  breadcrumb?: ReactNode
  action?: ReactNode
  description?: string
}

export function PageHeader({
  title,
  breadcrumb,
  action,
  description,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4">
      {breadcrumb ? <div>{breadcrumb}</div> : null}

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-normal text-dark">
            {title}
          </h1>
          {description ? (
            <p className="max-w-3xl text-sm leading-6 text-neutral-700">
              {description}
            </p>
          ) : null}
        </div>

        {action ? <div className="shrink-0 md:pt-1">{action}</div> : null}
      </div>
    </div>
  )
}

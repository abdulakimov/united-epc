'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

/* ──────────────────────────────────────────────────────────────────────────
   All colors are CSS variables (var(--color-*)) so the charts re-resolve
   automatically when next-themes flips `.admin-root.dark`. This is the same
   approach shadcn/ui charts use — no JS theme reads, no flicker.
   ────────────────────────────────────────────────────────────────────────── */

const AXIS_TICK = { fill: 'var(--color-muted-foreground)', fontSize: 11 } as const

interface TooltipPayloadItem {
  value?: number | string
  name?: string
}

interface TipProps {
  active?: boolean
  payload?: TooltipPayloadItem[]
  label?: string | number
  unit?: string
  showName?: boolean
}

/** Theme-aware tooltip (HTML, not SVG) — uses popover tokens so it reads in dark. */
function CardTooltip({ active, payload, label, unit, showName }: TipProps) {
  if (!active || !payload || payload.length === 0) return null
  const item = payload[0]
  if (!item) return null
  const heading = showName ? item.name : label
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
      {heading != null && heading !== '' && (
        <p className="mb-0.5 font-medium text-foreground">{heading}</p>
      )}
      <p className="text-muted-foreground">
        <span className="font-semibold tabular-nums text-foreground">{item.value}</span>
        {unit ? ` ${unit}` : ''}
      </p>
    </div>
  )
}

/* ── Inquiries trend — 30-day area ──────────────────────────────────────── */
export function InquiriesAreaChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="inqGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-brand)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--color-brand)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            minTickGap={28}
            interval="preserveStartEnd"
          />
          <YAxis allowDecimals={false} width={30} tickLine={false} axisLine={false} tick={AXIS_TICK} />
          <Tooltip
            content={<CardTooltip unit="so'rov" />}
            cursor={{ stroke: 'var(--color-border)', strokeWidth: 1 }}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="var(--color-brand)"
            strokeWidth={2}
            fill="url(#inqGrad)"
            isAnimationActive={false}
            activeDot={{ r: 4, fill: 'var(--color-brand)', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ── Inquiry pipeline — horizontal bars, per-status color ───────────────── */
export function PipelineBarChart({
  data,
}: {
  data: { label: string; count: number; color: string }[]
}) {
  return (
    <div className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart layout="vertical" data={data} margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={92}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
          />
          <Tooltip cursor={{ fill: 'var(--color-muted)' }} content={<CardTooltip unit="so'rov" />} />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18} isAnimationActive={false}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ── Top categories — horizontal bars, brand color ──────────────────────── */
export function TopCategoriesChart({ data }: { data: { name: string; count: number }[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart layout="vertical" data={data} margin={{ top: 4, right: 20, left: 8, bottom: 4 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={132}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
          />
          <Tooltip cursor={{ fill: 'var(--color-muted)' }} content={<CardTooltip unit="mahsulot" />} />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={16} fill="var(--color-brand)" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ── Products by status — donut + legend ────────────────────────────────── */
export function ProductsDonutChart({
  data,
  total,
}: {
  data: { label: string; count: number; color: string }[]
  total: number
}) {
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
      <div className="relative size-[160px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="label"
              innerRadius={52}
              outerRadius={74}
              paddingAngle={2}
              strokeWidth={0}
              isAnimationActive={false}
            >
              {data.map((d, i) => (
                <Cell key={i} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<CardTooltip unit="mahsulot" showName />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tabular-nums text-foreground">{total}</span>
          <span className="text-[11px] text-muted-foreground">jami</span>
        </div>
      </div>
      <ul className="w-full flex-1 space-y-2.5">
        {data.map((d) => (
          <li key={d.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="size-2.5 rounded-sm" style={{ backgroundColor: d.color }} />
              {d.label}
            </span>
            <span className="font-semibold tabular-nums text-foreground">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

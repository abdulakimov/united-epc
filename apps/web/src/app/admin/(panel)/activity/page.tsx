import * as React from 'react'
import { redirect } from 'next/navigation'
import { db } from '@repo/db'
import { format } from 'date-fns'
import {
  Plus,
  Pencil,
  Trash2,
  ArrowRightLeft,
  Star,
  StarOff,
  MessageSquare,
  Layers,
  History,
} from 'lucide-react'
import { getSession } from '@/lib/auth'
import { PageHeader } from '@/components/admin/ui/page-header'
import { EmptyState } from '@/components/admin/ui/empty-state'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

type Variant = React.ComponentProps<typeof Badge>['variant']

const ACTION_META: Record<
  string,
  { label: string; variant: Variant; icon: React.ComponentType<{ className?: string }>; tint: string }
> = {
  created: { label: 'Yaratildi', variant: 'success', icon: Plus, tint: 'bg-success/10 text-success' },
  updated: { label: 'Tahrirlandi', variant: 'outline', icon: Pencil, tint: 'bg-info/10 text-info' },
  deleted: { label: "O'chirildi", variant: 'error', icon: Trash2, tint: 'bg-destructive/10 text-destructive' },
  status_changed: { label: 'Status', variant: 'warning', icon: ArrowRightLeft, tint: 'bg-warning/10 text-warning' },
  featured: { label: 'Tavsiya', variant: 'brand', icon: Star, tint: 'bg-brand/10 text-brand' },
  unfeatured: { label: 'Tavsiyadan olindi', variant: 'outline', icon: StarOff, tint: 'bg-muted text-muted-foreground' },
  note: { label: 'Izoh', variant: 'outline', icon: MessageSquare, tint: 'bg-muted text-muted-foreground' },
  bulk_status: { label: 'Ommaviy status', variant: 'warning', icon: Layers, tint: 'bg-warning/10 text-warning' },
  bulk_deleted: { label: 'Ommaviy o‘chirish', variant: 'error', icon: Layers, tint: 'bg-destructive/10 text-destructive' },
}

const ENTITY_LABEL: Record<string, string> = {
  product: 'Mahsulot',
  inquiry: "So'rov",
  category: 'Kategoriya',
  brand: 'Brend',
  banner: 'Banner',
  page: 'Sahifa',
  user: 'Foydalanuvchi',
}

export default async function ActivityPage() {
  const session = await getSession()
  if (!session) redirect('/admin/login')
  const me = await db.users.findUnique({ where: { id: session.userId }, select: { role: true } })
  if (me?.role !== 'owner' && me?.role !== 'admin') redirect('/admin')

  const entries = await db.audit_log.findMany({
    orderBy: { created_at: 'desc' },
    take: 100,
  })

  return (
    <div className="space-y-6">
      <PageHeader title="Faollik jurnali" description="Kim nima qilgani — oxirgi 100 ta amal" />

      {entries.length === 0 ? (
        <EmptyState
          icon={History}
          title="Hozircha amal yo'q"
          description="Admin amallari (yaratish, tahrirlash, o'chirish, status) shu yerda yoziladi."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {entries.map((e) => {
              const meta = ACTION_META[e.action] ?? {
                label: e.action,
                variant: 'outline' as Variant,
                icon: History,
                tint: 'bg-muted text-muted-foreground',
              }
              const Icon = meta.icon
              const entity = ENTITY_LABEL[e.entity] ?? e.entity
              return (
                <li key={e.id} className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/40">
                  <div className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg', meta.tint)}>
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                      <span className="text-sm font-medium text-foreground">{entity}</span>
                      {e.summary && <span className="truncate text-sm text-muted-foreground">· {e.summary}</span>}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {e.user_email ?? 'Tizim'}
                    </p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground tabular-nums">
                    {e.created_at ? format(new Date(e.created_at), 'dd.MM HH:mm') : ''}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

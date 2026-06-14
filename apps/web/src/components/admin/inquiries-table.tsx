'use client'

import * as React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useQueryState, parseAsString } from 'nuqs'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { Trash2, ChevronDown, Inbox } from 'lucide-react'
import { InquiryDetailSheet } from '@/components/admin/inquiry-detail-sheet'
import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DataTable } from '@/components/admin/ui/data-table'
import { EmptyState } from '@/components/admin/ui/empty-state'
import { ConfirmDialog } from '@/components/admin/ui/confirm-dialog'
import { StatusFilter } from '@/components/admin/ui/status-filter'
import { deleteInquiry, setInquiryStatus } from '@/lib/actions/inquiries'

export interface InquiryRow {
  id: string
  name: string
  phone: string
  email: string | null
  company: string | null
  message: string | null
  quantity: string | null
  status: string
  product: string | null
  source: string | null
  statusComment: string | null
  created: string | null
}

type InquiryStatus = 'new' | 'contacted' | 'quoted' | 'closed' | 'spam'

const STATUS_META: Record<string, { label: string; variant: React.ComponentProps<typeof Badge>['variant'] }> = {
  new: { label: 'Yangi', variant: 'status-new' },
  contacted: { label: "Bog'lanildi", variant: 'status-contacted' },
  quoted: { label: 'Narx berildi', variant: 'status-quoted' },
  closed: { label: 'Yopildi', variant: 'status-closed' },
  spam: { label: 'Spam', variant: 'status-spam' },
}

function StatusCell({ row }: { row: InquiryRow }) {
  const router = useRouter()
  const [pending, start] = React.useTransition()
  const [status, setStatus] = React.useState(row.status)
  React.useEffect(() => setStatus(row.status), [row.status])
  const meta = STATUS_META[status] ?? { label: status, variant: 'default' as const }

  function change(next: InquiryStatus) {
    if (next === status) return
    const prev = status
    setStatus(next)
    start(async () => {
      const res = await setInquiryStatus(row.id, next)
      if (res.ok) {
        toast.success(`Status: ${STATUS_META[next]?.label}`)
        router.refresh()
      } else {
        setStatus(prev)
        toast.error(res.error)
      }
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
        <button type="button" disabled={pending} className="inline-flex items-center gap-1 disabled:opacity-60">
          <Badge variant={meta.variant}>{meta.label}</Badge>
          <ChevronDown className="size-3 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" onClick={(e) => e.stopPropagation()}>
        {(Object.keys(STATUS_META) as InquiryStatus[]).map((s) => (
          <DropdownMenuItem key={s} onClick={() => change(s)}>
            <Badge variant={STATUS_META[s]!.variant}>{STATUS_META[s]!.label}</Badge>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function RowActions({ row }: { row: InquiryRow }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [pending, start] = React.useTransition()

  function onConfirm() {
    start(async () => {
      const res = await deleteInquiry(row.id)
      if (res.ok) {
        toast.success("So'rov o'chirildi")
        setOpen(false)
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  return (
    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
      <Button
        variant="ghost"
        size="icon"
        className="size-8 text-muted-foreground hover:text-destructive"
        onClick={() => setOpen(true)}
        title="O'chirish"
      >
        <Trash2 className="size-4" />
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="So'rov o'chirilsinmi?"
        description={`"${row.name}" so'rovi butunlay o'chiriladi. Bu amalni qaytarib bo'lmaydi.`}
        confirmLabel="O'chirish"
        destructive
        loading={pending}
        onConfirm={onConfirm}
      />
    </div>
  )
}

export function InquiriesTable({ data }: { data: InquiryRow[] }) {
  const [status, setStatus] = useQueryState('status', parseAsString.withDefault(''))
  const searchParams = useSearchParams()
  const [selectedId, setSelectedId] = React.useState<string | null>(null)

  // Open the detail panel from a dashboard ?focus=<id> deep-link.
  React.useEffect(() => {
    const focus = searchParams.get('focus')
    if (focus) setSelectedId(focus)
  }, [searchParams])

  const selected = React.useMemo(() => data.find((d) => d.id === selectedId) ?? null, [data, selectedId])

  const filtered = React.useMemo(
    () => (status ? data.filter((i) => i.status === status) : data),
    [data, status],
  )

  const columns = React.useMemo<ColumnDef<InquiryRow, any>[]>( // eslint-disable-line @typescript-eslint/no-explicit-any
    () => [
      {
        accessorKey: 'name',
        header: 'Mijoz',
        meta: { label: 'Mijoz' },
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{row.original.name}</p>
            {row.original.company && (
              <p className="truncate text-xs text-muted-foreground">{row.original.company}</p>
            )}
          </div>
        ),
      },
      {
        id: 'contact',
        accessorFn: (r) => `${r.phone} ${r.email ?? ''}`,
        header: 'Aloqa',
        meta: { label: 'Aloqa' },
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="truncate text-foreground tabular-nums">{row.original.phone}</p>
            {row.original.email && (
              <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
            )}
          </div>
        ),
      },
      {
        id: 'message',
        accessorFn: (r) => r.message ?? '',
        header: 'Xabar',
        meta: { label: 'Xabar' },
        cell: ({ row }) =>
          row.original.message ? (
            <p className="line-clamp-2 max-w-xs text-muted-foreground">{row.original.message}</p>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        id: 'product',
        accessorFn: (r) => r.product ?? '',
        header: 'Mahsulot',
        meta: { label: 'Mahsulot' },
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.product ?? '—'}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        meta: { label: 'Status' },
        cell: ({ row }) => <StatusCell row={row.original} />,
      },
      {
        id: 'created',
        accessorFn: (r) => r.created ?? '',
        header: 'Sana',
        meta: { label: 'Sana' },
        cell: ({ row }) =>
          row.original.created ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              {format(new Date(row.original.created), 'dd.MM.yyyy')}
            </span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => <RowActions row={row.original} />,
      },
    ],
    [],
  )

  return (
    <>
      <DataTable
        columns={columns}
        data={filtered}
        getRowId={(r) => r.id}
        searchPlaceholder="Mijoz, telefon…"
        onRowClick={(row) => setSelectedId(row.id)}
        toolbar={
          <StatusFilter
            value={status}
            onChange={(v) => void setStatus(v || null)}
            allLabel="Barchasi"
            options={[
              { value: 'new', label: 'Yangi' },
              { value: 'contacted', label: "Bog'lanildi" },
              { value: 'quoted', label: 'Narx berildi' },
              { value: 'closed', label: 'Yopildi' },
              { value: 'spam', label: 'Spam' },
            ]}
          />
        }
        emptyState={
          <EmptyState
            icon={Inbox}
            title="So'rov topilmadi"
            description="Qidiruv yoki filtrlarni o'zgartiring. Yangi so'rovlar shu yerda ko'rinadi."
          />
        }
      />
      <InquiryDetailSheet
        inquiry={selected}
        open={selected !== null}
        onOpenChange={(o) => {
          if (!o) setSelectedId(null)
        }}
      />
    </>
  )
}

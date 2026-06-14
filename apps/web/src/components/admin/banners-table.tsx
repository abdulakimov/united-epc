'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString } from 'nuqs'
import { toast } from 'sonner'
import { Pencil, Trash2, ChevronDown, Image as ImageIcon } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import { CldImage } from '@/components/shared/cld-image'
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
import { deleteBanner, setBannerStatus } from '@/lib/actions/banners'

export interface BannerRow {
  id: string
  title: string | null
  imageId: string | null
  link: string | null
  sort: number | null
  status: string
}

type BannerStatus = 'draft' | 'published' | 'archived'

const STATUS_META: Record<string, { label: string; variant: React.ComponentProps<typeof Badge>['variant'] }> = {
  draft: { label: 'Qoralama', variant: 'warning' },
  published: { label: 'Chop etilgan', variant: 'success' },
  archived: { label: 'Arxiv', variant: 'outline' },
}

function StatusCell({ row }: { row: BannerRow }) {
  const router = useRouter()
  const [pending, start] = React.useTransition()
  const meta = STATUS_META[row.status] ?? { label: row.status, variant: 'default' as const }

  function change(status: BannerStatus) {
    if (status === row.status) return
    start(async () => {
      const res = await setBannerStatus(row.id, status)
      if (res.ok) {
        toast.success(`Status: ${STATUS_META[status]?.label}`)
        router.refresh()
      } else {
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
        {(Object.keys(STATUS_META) as BannerStatus[]).map((s) => (
          <DropdownMenuItem key={s} onClick={() => change(s)}>
            <Badge variant={STATUS_META[s]!.variant}>{STATUS_META[s]!.label}</Badge>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function RowActions({ row }: { row: BannerRow }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [pending, start] = React.useTransition()

  function onConfirm() {
    start(async () => {
      const res = await deleteBanner(row.id)
      if (res.ok) {
        toast.success("Banner o'chirildi")
        setOpen(false)
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  return (
    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
      <Button asChild variant="ghost" size="icon" className="size-8">
        <Link href={`/admin/banners/${row.id}`} title="Tahrirlash">
          <Pencil className="size-4" />
        </Link>
      </Button>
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
        title="Banner o'chirilsinmi?"
        description={`"${row.title ?? 'Sarlavhasiz'}" butunlay o'chiriladi. Bu amalni qaytarib bo'lmaydi.`}
        confirmLabel="O'chirish"
        destructive
        loading={pending}
        onConfirm={onConfirm}
      />
    </div>
  )
}

export function BannersTable({ data }: { data: BannerRow[] }) {
  const router = useRouter()
  const [status, setStatus] = useQueryState('status', parseAsString.withDefault(''))

  const filtered = React.useMemo(
    () => (status ? data.filter((b) => b.status === status) : data),
    [data, status],
  )

  const columns = React.useMemo<ColumnDef<BannerRow, any>[]>( // eslint-disable-line @typescript-eslint/no-explicit-any
    () => [
      {
        id: 'image',
        header: '',
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => (
          <div className="flex h-8 w-14 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
            {row.original.imageId ? (
              <CldImage publicId={row.original.imageId} alt="" width={56} height={32} className="size-full object-cover" />
            ) : (
              <ImageIcon className="size-4 text-muted-foreground/40" />
            )}
          </div>
        ),
      },
      {
        id: 'title',
        accessorFn: (r) => r.title ?? '',
        header: 'Sarlavha',
        meta: { label: 'Sarlavha' },
        cell: ({ row }) =>
          row.original.title ? (
            <span className="font-medium text-foreground">{row.original.title}</span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        id: 'link',
        accessorFn: (r) => r.link ?? '',
        header: 'Havola',
        meta: { label: 'Havola' },
        cell: ({ row }) =>
          row.original.link ? (
            <span className="block max-w-xs truncate text-muted-foreground">{row.original.link}</span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        id: 'sort',
        accessorFn: (r) => r.sort ?? 0,
        header: 'Tartib',
        meta: { label: 'Tartib' },
        cell: ({ row }) =>
          row.original.sort != null ? (
            <span className="tabular-nums text-foreground">{row.original.sort}</span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        meta: { label: 'Status' },
        cell: ({ row }) => <StatusCell row={row.original} />,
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
    <DataTable
      columns={columns}
      data={filtered}
      getRowId={(r) => r.id}
      searchPlaceholder="Sarlavha bo'yicha qidirish…"
      onRowClick={(r) => router.push(`/admin/banners/${r.id}`)}
      toolbar={
        <select
          value={status}
          onChange={(e) => void setStatus(e.target.value || null)}
          className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Barcha status</option>
          <option value="published">Chop etilgan</option>
          <option value="draft">Qoralama</option>
          <option value="archived">Arxiv</option>
        </select>
      }
      emptyState={
        <EmptyState
          icon={ImageIcon}
          title="Banner topilmadi"
          description="Qidiruv yoki filtrlarni o'zgartiring, yoki yangi banner qo'shing."
        />
      }
    />
  )
}

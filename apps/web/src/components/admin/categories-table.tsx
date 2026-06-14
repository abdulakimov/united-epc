'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString } from 'nuqs'
import { toast } from 'sonner'
import { Pencil, Trash2, ChevronDown, FolderTree } from 'lucide-react'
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
import { deleteCategory, setCategoryStatus } from '@/lib/actions/categories'

export interface CategoryRow {
  id: string
  name_uz: string
  slug: string
  status: string
  imageId: string | null
  parent: string | null
  productCount: number
}

type CategoryStatus = 'draft' | 'published' | 'archived'

const STATUS_META: Record<string, { label: string; variant: React.ComponentProps<typeof Badge>['variant'] }> = {
  draft: { label: 'Qoralama', variant: 'warning' },
  published: { label: 'Chop etilgan', variant: 'success' },
  archived: { label: 'Arxiv', variant: 'outline' },
}

function StatusCell({ row }: { row: CategoryRow }) {
  const router = useRouter()
  const [pending, start] = React.useTransition()
  const meta = STATUS_META[row.status] ?? { label: row.status, variant: 'default' as const }

  function change(status: CategoryStatus) {
    if (status === row.status) return
    start(async () => {
      const res = await setCategoryStatus(row.id, status)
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
        {(Object.keys(STATUS_META) as CategoryStatus[]).map((s) => (
          <DropdownMenuItem key={s} onClick={() => change(s)}>
            <Badge variant={STATUS_META[s]!.variant}>{STATUS_META[s]!.label}</Badge>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function RowActions({ row }: { row: CategoryRow }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [pending, start] = React.useTransition()

  function onConfirm() {
    start(async () => {
      const res = await deleteCategory(row.id)
      if (res.ok) {
        toast.success("Kategoriya o'chirildi")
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
        <Link href={`/admin/categories/${row.id}`} title="Tahrirlash">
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
        title="Kategoriya o'chirilsinmi?"
        description={`"${row.name_uz}" butunlay o'chiriladi. Bu amalni qaytarib bo'lmaydi.`}
        confirmLabel="O'chirish"
        destructive
        loading={pending}
        onConfirm={onConfirm}
      />
    </div>
  )
}

export function CategoriesTable({ data }: { data: CategoryRow[] }) {
  const router = useRouter()
  const [status, setStatus] = useQueryState('status', parseAsString.withDefault(''))

  const filtered = React.useMemo(
    () => (status ? data.filter((c) => c.status === status) : data),
    [data, status],
  )

  const columns = React.useMemo<ColumnDef<CategoryRow, any>[]>( // eslint-disable-line @typescript-eslint/no-explicit-any
    () => [
      {
        id: 'image',
        header: '',
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => (
          <div className="flex size-9 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
            {row.original.imageId ? (
              <CldImage publicId={row.original.imageId} alt="" width={36} height={36} className="size-full object-contain" />
            ) : (
              <FolderTree className="size-4 text-muted-foreground/40" />
            )}
          </div>
        ),
      },
      {
        accessorKey: 'name_uz',
        header: 'Nomi',
        meta: { label: 'Nomi' },
        cell: ({ row }) => (
          <p className="truncate font-medium text-foreground">{row.original.name_uz}</p>
        ),
      },
      {
        accessorKey: 'slug',
        header: 'Slug',
        meta: { label: 'Slug' },
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.slug}</span>,
      },
      {
        id: 'parent',
        accessorFn: (r) => r.parent ?? '',
        header: 'Ota',
        meta: { label: 'Ota' },
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.parent ?? '—'}</span>,
      },
      {
        accessorKey: 'productCount',
        header: 'Mahsulot',
        meta: { label: 'Mahsulot' },
        cell: ({ row }) => (
          <span className="tabular-nums text-foreground">{row.original.productCount}</span>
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
      searchPlaceholder="Nom yoki slug..."
      onRowClick={(r) => router.push(`/admin/categories/${r.id}`)}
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
          icon={FolderTree}
          title="Kategoriya topilmadi"
          description="Qidiruv yoki filtrlarni o'zgartiring, yoki yangi kategoriya qo'shing."
        />
      }
    />
  )
}

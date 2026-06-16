'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString } from 'nuqs'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { Pencil, Trash2, Star, ChevronDown, Package } from 'lucide-react'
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
import { StatusFilter } from '@/components/admin/ui/status-filter'
import {
  deleteProduct,
  setProductStatus,
  setProductFeatured,
  bulkDeleteProducts,
  bulkSetProductStatus,
} from '@/lib/actions/products'
import { cn } from '@/lib/utils'

export interface ProductRow {
  id: string
  name_uz: string
  sku: string | null
  status: string
  is_featured: boolean
  in_stock: boolean
  price: number | null
  price_on_request: boolean
  currency: string | null
  category: string | null
  brand: string | null
  imageId: string | null
  updated: string | null
}

type ProductStatus = 'draft' | 'published' | 'archived'

const STATUS_META: Record<string, { label: string; variant: React.ComponentProps<typeof Badge>['variant'] }> = {
  draft: { label: 'Qoralama', variant: 'warning' },
  published: { label: 'Chop etilgan', variant: 'success' },
  archived: { label: 'Arxiv', variant: 'outline' },
}

function fmtPrice(row: ProductRow): string {
  if (row.price_on_request || row.price == null) return "So'rov asosida"
  return `${row.price.toLocaleString('ru-RU')} ${row.currency ?? ''}`.trim()
}

function StatusCell({ row }: { row: ProductRow }) {
  const router = useRouter()
  const [pending, start] = React.useTransition()
  // Optimistic: show the chosen status instantly, revert on error.
  const [status, setStatus] = React.useState(row.status)
  React.useEffect(() => setStatus(row.status), [row.status])
  const meta = STATUS_META[status] ?? { label: status, variant: 'default' as const }

  function change(next: ProductStatus) {
    if (next === status) return
    const prev = status
    setStatus(next)
    start(async () => {
      const res = await setProductStatus(row.id, next)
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
        {(Object.keys(STATUS_META) as ProductStatus[]).map((s) => (
          <DropdownMenuItem key={s} onClick={() => change(s)}>
            <Badge variant={STATUS_META[s]!.variant}>{STATUS_META[s]!.label}</Badge>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Optimistic featured-star quick toggle. */
function FeaturedToggle({ row }: { row: ProductRow }) {
  const router = useRouter()
  const [featured, setFeatured] = React.useState(row.is_featured)
  const [pending, start] = React.useTransition()
  React.useEffect(() => setFeatured(row.is_featured), [row.is_featured])

  function toggle(e: React.MouseEvent) {
    e.stopPropagation()
    const next = !featured
    setFeatured(next)
    start(async () => {
      const res = await setProductFeatured(row.id, next)
      if (res.ok) {
        router.refresh()
      } else {
        setFeatured(!next)
        toast.error(res.error)
      }
    })
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      title={featured ? 'Tavsiyadan olish' : 'Tavsiya etish'}
      className="shrink-0 rounded p-0.5 disabled:opacity-50"
    >
      <Star
        className={cn(
          'size-4 transition-colors',
          featured ? 'fill-brand text-brand' : 'text-muted-foreground/40 hover:text-brand',
        )}
      />
    </button>
  )
}

function RowActions({ row }: { row: ProductRow }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [pending, start] = React.useTransition()

  function onConfirm() {
    start(async () => {
      const res = await deleteProduct(row.id)
      if (res.ok) {
        toast.success("Mahsulot o'chirildi")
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
        <Link href={`/admin/products/${row.id}`} title="Tahrirlash">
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
        title="Mahsulot o'chirilsinmi?"
        description={`"${row.name_uz}" butunlay o'chiriladi. Bu amalni qaytarib bo'lmaydi.`}
        confirmLabel="O'chirish"
        destructive
        loading={pending}
        onConfirm={onConfirm}
      />
    </div>
  )
}

function BulkActions({ ids, clear }: { ids: string[]; clear: () => void }) {
  const router = useRouter()
  const [pending, start] = React.useTransition()
  const [confirmOpen, setConfirmOpen] = React.useState(false)

  function bulkStatus(status: ProductStatus) {
    start(async () => {
      const res = await bulkSetProductStatus(ids, status)
      if (res.ok) {
        toast.success(`${res.data.updated} ta mahsulot yangilandi`)
        clear()
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  function bulkDelete() {
    start(async () => {
      const res = await bulkDeleteProducts(ids)
      if (res.ok) {
        toast.success(
          res.data.blocked > 0
            ? `${res.data.deleted} ta o'chirildi, ${res.data.blocked} ta bog'liqligi sabab o'tkazib yuborildi`
            : `${res.data.deleted} ta mahsulot o'chirildi`,
        )
        setConfirmOpen(false)
        clear()
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="sm" disabled={pending}>
            Status o‘zgartirish <ChevronDown className="size-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {(Object.keys(STATUS_META) as ProductStatus[]).map((s) => (
            <DropdownMenuItem key={s} onClick={() => bulkStatus(s)}>
              {STATUS_META[s]!.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="destructive" size="sm" disabled={pending} onClick={() => setConfirmOpen(true)}>
        <Trash2 className="size-4" /> O‘chirish
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`${ids.length} ta mahsulot o'chirilsinmi?`}
        description="Tanlangan mahsulotlar o'chiriladi. So'rovga bog'langanlari o'tkazib yuboriladi."
        confirmLabel="O'chirish"
        destructive
        loading={pending}
        onConfirm={bulkDelete}
      />
    </>
  )
}

export function ProductsTable({ data }: { data: ProductRow[] }) {
  const router = useRouter()
  const [status, setStatus] = useQueryState('status', parseAsString.withDefault(''))

  const filtered = React.useMemo(
    () => (status ? data.filter((p) => p.status === status) : data),
    [data, status],
  )

  const columns = React.useMemo<ColumnDef<ProductRow, any>[]>( // eslint-disable-line @typescript-eslint/no-explicit-any
    () => [
      {
        id: 'image',
        header: '',
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => (
          <div className="flex size-10 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
            {row.original.imageId ? (
              <CldImage publicId={row.original.imageId} alt="" width={40} height={40} className="size-full object-contain" />
            ) : (
              <Package className="size-4 text-muted-foreground/40" />
            )}
          </div>
        ),
      },
      {
        accessorKey: 'name_uz',
        header: 'Nomi',
        meta: {
          label: 'Nomi',
          // Cap the column so long names truncate instead of pushing every other column off-screen.
          cellClassName: 'max-w-[200px] sm:max-w-[280px] lg:max-w-[360px] xl:max-w-[480px]',
        },
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <div onClick={(e) => e.stopPropagation()}>
              <FeaturedToggle row={row.original} />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground" title={row.original.name_uz}>
                {row.original.name_uz}
              </p>
              {row.original.sku && <p className="truncate text-xs text-muted-foreground">{row.original.sku}</p>}
            </div>
          </div>
        ),
      },
      {
        id: 'category',
        accessorFn: (r) => r.category ?? '',
        header: 'Kategoriya',
        meta: { label: 'Kategoriya' },
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.category ?? '—'}</span>,
      },
      {
        id: 'brand',
        accessorFn: (r) => r.brand ?? '',
        header: 'Brend',
        meta: { label: 'Brend' },
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.brand ?? '—'}</span>,
      },
      {
        id: 'price',
        accessorFn: (r) => r.price ?? 0,
        header: 'Narx',
        meta: { label: 'Narx' },
        cell: ({ row }) => (
          <span className="whitespace-nowrap tabular-nums text-foreground">{fmtPrice(row.original)}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        meta: { label: 'Status' },
        cell: ({ row }) => <StatusCell row={row.original} />,
      },
      {
        id: 'updated',
        accessorFn: (r) => r.updated ?? '',
        header: 'Yangilangan',
        meta: { label: 'Yangilangan' },
        cell: ({ row }) =>
          row.original.updated ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              {format(new Date(row.original.updated), 'dd.MM.yyyy')}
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
    <DataTable
      columns={columns}
      data={filtered}
      getRowId={(r) => r.id}
      enableSelection
      searchPlaceholder="Nom yoki SKU bo'yicha qidirish…"
      onRowClick={(r) => router.push(`/admin/products/${r.id}`)}
      bulkActions={(ids, clear) => <BulkActions ids={ids} clear={clear} />}
      toolbar={
        <StatusFilter
          value={status}
          onChange={(v) => void setStatus(v || null)}
          options={[
            { value: 'published', label: 'Chop etilgan' },
            { value: 'draft', label: 'Qoralama' },
            { value: 'archived', label: 'Arxiv' },
          ]}
        />
      }
      emptyState={
        <EmptyState
          icon={Package}
          title="Mahsulot topilmadi"
          description="Qidiruv yoki filtrlarni o'zgartiring, yoki yangi mahsulot qo'shing."
        />
      }
    />
  )
}

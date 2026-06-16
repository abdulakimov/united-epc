'use client'

import * as React from 'react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type RowSelectionState,
  type VisibilityState,
} from '@tanstack/react-table'
import {
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Search,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface DataTableProps<TData> {
  // TanStack columns hold heterogeneous value types — `any` is intentional here.
  columns: ColumnDef<TData, any>[] // eslint-disable-line @typescript-eslint/no-explicit-any
  data: TData[]
  getRowId: (row: TData) => string
  enableSelection?: boolean
  searchPlaceholder?: string
  /** Extra filter controls rendered next to the search box. */
  toolbar?: React.ReactNode
  /** Sticky bar shown when rows are selected. */
  bulkActions?: (selectedIds: string[], clear: () => void) => React.ReactNode
  onRowClick?: (row: TData) => void
  emptyState?: React.ReactNode
  pageSize?: number
  /** Mobile card renderer; when provided the table is hidden below `lg`. */
  mobileCard?: (row: TData) => React.ReactNode
}

/** Per-column display options carried on `columnDef.meta`. */
type ColMeta = {
  label?: string
  /** Tailwind classes applied to the column's <th>. */
  headerClassName?: string
  /** Tailwind classes applied to the column's <td> — e.g. `max-w-[360px]` to cap width + truncate. */
  cellClassName?: string
  /** Fixed pixel width for the column. */
  width?: number
}

function colLabel<TData>(col: { id: string; columnDef: { meta?: unknown } }): string {
  const meta = col.columnDef.meta as ColMeta | undefined
  return meta?.label ?? col.id
}

export function DataTable<TData>({
  columns,
  data,
  getRowId,
  enableSelection = false,
  searchPlaceholder = 'Qidirish…',
  toolbar,
  bulkActions,
  onRowClick,
  emptyState,
  pageSize = 25,
  mobileCard,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [globalFilter, setGlobalFilter] = React.useState('')

  const selectColumn: ColumnDef<TData, unknown> = React.useMemo(
    () => ({
      id: '__select',
      enableSorting: false,
      enableHiding: false,
      header: ({ table }) => (
        <Checkbox
          aria-label="Hammasini tanlash"
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? 'indeterminate'
                : false
          }
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label="Qatorni tanlash"
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          onClick={(e) => e.stopPropagation()}
        />
      ),
    }),
    [],
  )

  const allColumns = React.useMemo(
    () => (enableSelection ? [selectColumn, ...columns] : columns),
    [enableSelection, selectColumn, columns],
  )

  const table = useReactTable({
    data,
    columns: allColumns,
    state: { sorting, rowSelection, columnVisibility, globalFilter },
    getRowId,
    enableRowSelection: enableSelection,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: 'includesString',
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  })

  const rows = table.getRowModel().rows
  const selectedIds = table.getSelectedRowModel().rows.map((r) => getRowId(r.original))
  const hideableColumns = table.getAllColumns().filter((c) => c.getCanHide())

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 pl-8"
          />
        </div>
        {toolbar}
        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="sm">
                <SlidersHorizontal className="size-4" />
                <span className="hidden sm:inline">Ustunlar</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuLabel>Ko‘rinadigan ustunlar</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {hideableColumns.map((col) => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  checked={col.getIsVisible()}
                  onCheckedChange={(v) => col.toggleVisibility(!!v)}
                  onSelect={(e) => e.preventDefault()}
                >
                  {colLabel(col)}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Bulk bar */}
      {enableSelection && bulkActions && selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-brand/40 bg-brand/10 px-3 py-2">
          <span className="text-sm font-medium text-foreground">{selectedIds.length} ta tanlandi</span>
          <div className="ml-auto flex items-center gap-2">
            {bulkActions(selectedIds, () => table.resetRowSelection())}
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        emptyState ?? (
          <div className="rounded-xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
            Hech narsa topilmadi
          </div>
        )
      ) : (
        <>
          {/* Desktop table */}
          <div className={cn('overflow-x-auto rounded-xl border border-border bg-card', mobileCard && 'hidden lg:block')}>
            <table className="w-full text-sm">
              <thead>
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id} className="border-b border-border bg-muted/40 text-left">
                    {hg.headers.map((header) => {
                      const canSort = header.column.getCanSort()
                      const sorted = header.column.getIsSorted()
                      const meta = header.column.columnDef.meta as ColMeta | undefined
                      const width = meta?.width ?? (header.column.id === '__select' ? 40 : undefined)
                      return (
                        <th
                          key={header.id}
                          className={cn('h-10 px-3 text-xs font-medium text-muted-foreground', meta?.headerClassName)}
                          style={width != null ? { width } : undefined}
                        >
                          {header.isPlaceholder ? null : canSort ? (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className="-ml-1 inline-flex items-center gap-1 rounded px-1 py-0.5 hover:text-foreground"
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {sorted === 'asc' ? (
                                <ArrowUp className="size-3.5" />
                              ) : sorted === 'desc' ? (
                                <ArrowDown className="size-3.5" />
                              ) : (
                                <ChevronsUpDown className="size-3.5 opacity-40" />
                              )}
                            </button>
                          ) : (
                            flexRender(header.column.columnDef.header, header.getContext())
                          )}
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={cn(
                      'border-b border-border/70 last:border-0 transition-colors hover:bg-accent/40',
                      row.getIsSelected() && 'bg-brand/10',
                      onRowClick && 'cursor-pointer',
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          'px-3 py-2 align-middle',
                          (cell.column.columnDef.meta as ColMeta | undefined)?.cellClassName,
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          {mobileCard && (
            <div className="space-y-2 lg:hidden">
              {rows.map((row) => (
                <div key={row.id}>{mobileCard(row.original)}</div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Pagination */}
      {table.getPageCount() > 1 && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <p className="text-xs text-muted-foreground tabular-nums">
            {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}–
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length,
            )}{' '}
            / {table.getFilteredRowModel().rows.length}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="px-2 text-xs text-muted-foreground tabular-nums">
              {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

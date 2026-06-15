// Catalog skeleton — shown on navigation while the (dynamic) catalog page loads.
export default function CatalogLoading() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-5">
      <div className="mb-4 h-3 w-40 animate-pulse rounded bg-neutral-100" />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-neutral-200 bg-white p-3 shadow-sm">
            <div className="aspect-[4/3] w-full animate-pulse rounded-md bg-neutral-100" />
            <div className="mt-3 h-3 w-1/3 animate-pulse rounded bg-neutral-100" />
            <div className="mt-2 h-3.5 w-4/5 animate-pulse rounded bg-neutral-100" />
            <div className="mt-3 h-4 w-2/5 animate-pulse rounded bg-neutral-100" />
          </div>
        ))}
      </div>
    </div>
  )
}

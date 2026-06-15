// Brands grid skeleton.
export default function BrandsLoading() {
  return (
    <div className="min-h-screen bg-neutral-50 py-10">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-5">
        <div className="mb-6 h-3 w-32 animate-pulse rounded bg-neutral-200/70" />
        <div className="h-7 w-48 animate-pulse rounded bg-neutral-200/70" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex h-28 animate-pulse items-center justify-center rounded-xl border border-neutral-200 bg-white shadow-sm" />
          ))}
        </div>
      </div>
    </div>
  )
}

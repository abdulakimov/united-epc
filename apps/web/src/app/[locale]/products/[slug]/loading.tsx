// Product detail skeleton — shown while the product page loads.
export default function ProductLoading() {
  return (
    <div className="bg-neutral-50">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-5">
        <div className="h-3 w-56 animate-pulse rounded bg-neutral-200/70 py-3 my-3" />
        <div className="grid grid-cols-1 gap-5 pb-8 lg:grid-cols-2 lg:items-start">
          <div className="aspect-[4/3] w-full animate-pulse rounded-lg border border-neutral-200 bg-white" />
          <div className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5">
            <div className="h-4 w-24 animate-pulse rounded bg-neutral-100" />
            <div className="h-7 w-4/5 animate-pulse rounded bg-neutral-100" />
            <div className="h-px w-full bg-neutral-100" />
            <div className="h-8 w-1/3 animate-pulse rounded bg-neutral-100" />
            <div className="space-y-2 pt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-4 w-full animate-pulse rounded bg-neutral-100" />
              ))}
            </div>
            <div className="h-11 w-full animate-pulse rounded-lg bg-neutral-100" />
          </div>
        </div>
      </div>
    </div>
  )
}

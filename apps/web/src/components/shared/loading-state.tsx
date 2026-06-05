import { Grid } from "@/components/ui/layout"
import { Skeleton } from "@/components/ui/skeleton"

type LoadingStateProps = {
  count?: number
  cols?: 2 | 3 | 4
}

export function LoadingState({ count = 8, cols = 4 }: LoadingStateProps) {
  return (
    <Grid cols={cols}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-3"
        >
          <Skeleton className="aspect-square w-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </Grid>
  )
}

export type { LoadingStateProps }

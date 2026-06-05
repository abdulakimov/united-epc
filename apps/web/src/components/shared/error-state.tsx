import { AlertTriangle, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"

type ErrorStateProps = {
  message?: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-neutral-100 text-error">
        <AlertTriangle />
      </div>
      {message ? (
        <p className="text-sm leading-6 text-neutral-500">{message}</p>
      ) : null}
      {onRetry ? (
        <Button type="button" variant="outline" size="icon" onClick={onRetry}>
          <RefreshCw />
          <span className="sr-only">Retry</span>
        </Button>
      ) : null}
    </div>
  )
}

export type { ErrorStateProps }

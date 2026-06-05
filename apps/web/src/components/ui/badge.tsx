import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-error aria-invalid:ring-error/20",
  {
    variants: {
      variant: {
        default: "bg-neutral-100 text-neutral-700",
        outline: "border-neutral-200 bg-transparent text-neutral-700",
        brand: "bg-brand text-dark",
        success: "bg-success text-white",
        warning: "bg-warning text-white",
        error: "bg-error text-white",
        "status-new": "bg-status-new text-white",
        "status-contacted": "bg-status-contacted text-white",
        "status-quoted": "bg-status-quoted text-white",
        "status-closed": "bg-status-closed text-white",
        "status-spam": "bg-status-spam text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }

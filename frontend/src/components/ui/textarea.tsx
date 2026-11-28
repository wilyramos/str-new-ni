import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-md border border-border-primary bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-text-tertiary focus-visible:border-brand-accent focus-visible:ring-[3px] focus-visible:ring-brand-accent/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-status-error aria-invalid:ring-status-error/20 md:text-sm dark:bg-surface-primary/30 dark:aria-invalid:ring-status-error/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

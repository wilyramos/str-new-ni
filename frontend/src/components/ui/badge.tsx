//File: frontend/components/ui/badge.tsx

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-[var(--radius-sm)] border font-semibold w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-brand-accent focus-visible:ring-[3px] focus-visible:ring-brand-accent transition-colors overflow-hidden select-none",
  {
    variants: {
      variant: {
        // ── Standard Shadcn ──
        default:
          "border-transparent bg-brand-primary text-text-inverse shadow hover:bg-brand-primary/90",
        secondary:
          "border-transparent bg-surface-secondary text-button-secondary-text hover:bg-surface-secondary/80",
        destructive:
          "border-transparent bg-status-error text-text-inverse hover:bg-status-error/90",
        outline:
          "border-border-primary bg-transparent text-text-primary",

        // ── Semánticos & Estados de Órdenes / E-commerce ──
        success:
          "border-status-success/20 bg-status-success/10 text-status-success-text dark:text-status-success-text dark:border-status-success/30",
        warning:
          "border-status-warning/20 bg-status-warning/10 text-status-warning-text dark:text-status-warning-text dark:border-status-warning/30",
        info:
          "border-status-info/20 bg-status-info/10 text-status-info dark:text-status-info dark:border-status-info/30",
        purple:
          "border-status-info/30 bg-status-info/10 text-status-info dark:text-status-info dark:border-status-info/30",
        orange:
          "border-status-warning/20 bg-status-warning/10 text-status-warning-text dark:text-status-warning-text dark:border-status-warning/30",
        rose:
          "border-status-error/30 bg-status-error/10 text-status-error dark:text-status-error dark:border-status-error/30",
        neutral:
          "border-border-primary bg-surface-secondary text-text-secondary dark:border-border-strong dark:bg-brand-primary dark:text-text-disabled",
        
        // ── Solidos para resaltados fuertes ──
        "solid-success":
          "border-transparent bg-status-success text-white font-bold",
        "solid-warning":
          "border-transparent bg-status-warning text-text-primary font-bold",
        "solid-info":
          "border-transparent bg-status-info text-white font-bold",
      },
      size: {
        sm: "px-1.5 py-0.2 text-[10px] [&>svg]:size-2.5 gap-0.5",
        md: "px-2 py-0.5 text-xs [&>svg]:size-3 gap-1",
        lg: "px-2.5 py-1 text-xs [&>svg]:size-3.5 gap-1.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
)

export interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean
}

function Badge({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
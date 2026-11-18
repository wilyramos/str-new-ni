// File: frontend/components/ui/input.tsx
// Input único del proyecto (consolida input.tsx e InputV3.tsx).
// - Sin `label` ni `error`: campo plano, sin envoltorio.
// - Con `label`: etiqueta flotante. Con `error`: mensaje de error debajo.
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const fieldBase =
  "w-full min-w-0 rounded-radius-md border border-border-primary bg-surface-primary text-sm text-text-primary outline-none transition-all duration-fast hover:border-border-strong focus-visible:border-brand-accent focus-visible:ring-1 focus-visible:ring-brand-accent disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-surface-secondary disabled:border-border-secondary disabled:text-text-disabled aria-invalid:border-status-error aria-invalid:focus-visible:border-status-error aria-invalid:focus-visible:ring-status-error"

export interface InputProps extends React.ComponentProps<"input"> {
  label?: string
  error?: string
}

function Input({ className, type, label, id, error, disabled, ...props }: InputProps) {
  const generatedId = React.useId()
  const inputId = id || generatedId
  const errorId = `${inputId}-error`

  // Campo plano: mismo DOM que un <input> normal
  if (!label && !error) {
    return (
      <input
        type={type}
        id={inputId}
        disabled={disabled}
        data-slot="input"
        className={cn(fieldBase, "h-11 px-3.5 placeholder:text-text-tertiary", className)}
        {...props}
      />
    )
  }

  return (
    <div className="relative flex w-full flex-col">
      <div className="relative w-full">
        <input
          type={type}
          id={inputId}
          placeholder=" "
          disabled={disabled}
          data-slot="input"
          aria-invalid={!!error || undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(fieldBase, "peer h-12 px-3.5 pt-4.5 pb-1.5 font-normal", className)}
          {...props}
        />

        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              "pointer-events-none absolute left-3.5 top-1.5 origin-left select-none text-[11px] font-normal tracking-normal text-text-tertiary transition-all duration-fast",
              "peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-text-secondary",
              "peer-focus:top-1.5 peer-focus:text-[11px] peer-focus:text-brand-accent",
              "peer-disabled:text-text-disabled",
              "peer-aria-invalid:text-status-error"
            )}
          >
            {label}
          </label>
        )}
      </div>

      {error && (
        <span id={errorId} role="alert" className="mt-1.5 text-xs font-normal text-status-error">
          {error}
        </span>
      )}
    </div>
  )
}

export { Input }

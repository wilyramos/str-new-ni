// File: frontend/components/admin/ui/admin-resource-item.tsx
import React from "react";
import Image from "next/image";
import { Image as ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminResourceItemProps {
  title: string;
  subtitle?: string;
  imageUrl?: string;
  price?: number;
  badge?: React.ReactNode;
  onRemove?: () => void;
  className?: string;
}

export function AdminResourceItem({
  title,
  subtitle,
  imageUrl,
  price,
  badge,
  onRemove,
  className,
}: AdminResourceItemProps) {
  return (
    <div
      className={cn(
        "group relative flex items-center gap-2.5 bg-surface-primary border border-border-primary/80 p-1.5 px-2 rounded-md transition-all duration-150 hover:border-border-primary hover:shadow-2xs",
        className
      )}
    >
      <div className="relative h-8 w-8 flex-shrink-0 bg-surface-secondary rounded border border-border-primary/60 overflow-hidden flex items-center justify-center">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="32px"
            className="object-cover"
          />
        ) : (
          <ImageIcon className="w-3.5 h-3.5 text-text-disabled" />
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <span className="truncate text-xs font-semibold text-text-primary leading-none">{title}</span>
        {subtitle && <span className="truncate text-[10px] text-text-tertiary mt-0.5 leading-none">{subtitle}</span>}
      </div>

      {price !== undefined && (
        <span className="text-[11px] font-medium font-mono text-text-secondary">
          S/ {price.toFixed(2)}
        </span>
      )}

      {badge}

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="text-text-tertiary hover:text-status-error opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
// File: frontend/components/admin/ui/form/FormInputs.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Eye, EyeOff, Search, X, Check, UploadCloud, Trash2 } from "lucide-react";
import { useFormField } from "./FormRoot";
import { cn } from "@/lib/utils";

// ── 1. INPUT DE TEXTO / NÚMERO BASE CON PREFIJOS Y SUFIJOS ───────────────────
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  prefixNode?: React.ReactNode;
  suffixNode?: React.ReactNode;
}

export const AdminTextInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", prefixNode, suffixNode, disabled, ...props }, ref) => {
    const { error } = useFormField();

    return (
      <div
        className={cn(
          "flex items-center w-full border border-border-primary bg-surface-primary transition-all focus-within:border-brand-primary focus-within:ring-1 focus-within:ring-brand-primary/10",
          error && "border-status-error focus-within:border-status-error focus-within:ring-status-error/10",
          disabled && "bg-surface-secondary/70 text-text-tertiary cursor-not-allowed border-border-primary",
          className
        )}
      >
        {prefixNode && (
          <div className="pl-3 pr-1 text-text-tertiary text-[13px] select-none flex items-center shrink-0">
            {prefixNode}
          </div>
        )}
        <input
          type={type}
          ref={ref}
          disabled={disabled}
          className={cn(
            "w-full bg-transparent px-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none disabled:cursor-not-allowed",
            prefixNode && "pl-1.5",
            suffixNode && "pr-1.5"
          )}
          {...props}
        />
        {suffixNode && (
          <div className="pr-3 pl-1 text-text-tertiary text-[13px] select-none flex items-center shrink-0">
            {suffixNode}
          </div>
        )}
      </div>
    );
  }
);
AdminTextInput.displayName = "AdminTextInput";

// ── 2. TEXTAREA MULTILÍNEA ──────────────────────────────────────────────────
export const AdminTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, disabled, ...props }, ref) => {
  const { error } = useFormField();

  return (
    <textarea
      ref={ref}
      disabled={disabled}
      className={cn(
        "w-full border border-border-primary bg-surface-primary p-3 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/10 transition-all resize-y min-h-[90px] slim-scrollbar",
        error && "border-status-error focus:border-status-error focus:ring-status-error/10",
        disabled && "bg-surface-secondary/70 text-text-tertiary cursor-not-allowed border-border-primary",
        className
      )}
      {...props}
    />
  );
});
AdminTextarea.displayName = "AdminTextarea";

// ── 3. PASSWORD CON TOGGLE DE VISIBILIDAD ───────────────────────────────────
export const AdminPasswordInput = React.forwardRef<HTMLInputElement, Omit<InputProps, "type">>(
  ({ className, ...props }, ref) => {
    const [show, setShow] = useState(false);

    return (
      <AdminTextInput
        type={show ? "text" : "password"}
        ref={ref}
        className={className}
        suffixNode={
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="text-text-tertiary hover:text-text-secondary transition-colors focus:outline-none p-0.5"
            tabIndex={-1}
            title={show ? "Ocultar contraseña" : "Ver contraseña"}
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
        {...props}
      />
    );
  }
);
AdminPasswordInput.displayName = "AdminPasswordInput";

// ── 4. MONEDA (PEN / USD / EUR) ─────────────────────────────────────────────
export interface CurrencyInputProps extends Omit<InputProps, "onChange" | "value"> {
  currency?: "PEN" | "USD" | "EUR";
  value?: number | string | null;
  onChange?: (val: number | null) => void;
}

export const AdminCurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ currency = "PEN", value, onChange, ...props }, ref) => {
    const currencySymbols: Record<string, string> = {
      PEN: "S/",
      USD: "$",
      EUR: "€",
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/[^0-9.]/g, "");
      if (raw === "") {
        onChange?.(null);
        return;
      }
      const parsed = parseFloat(raw);
      onChange?.(isNaN(parsed) ? null : parsed);
    };

    return (
      <AdminTextInput
        type="text"
        inputMode="decimal"
        prefixNode={
          <span className="font-mono text-text-tertiary font-bold text-xs">
            {currencySymbols[currency]}
          </span>
        }
        value={value === undefined || value === null ? "" : value}
        onChange={handleChange}
        ref={ref}
        placeholder="0.00"
        {...props}
      />
    );
  }
);
AdminCurrencyInput.displayName = "AdminCurrencyInput";

// ── 5. PORCENTAJE ───────────────────────────────────────────────────────────
export interface PercentageInputProps extends Omit<InputProps, "onChange" | "value"> {
  value?: number | string | null;
  onChange?: (val: number | null) => void;
}

export const AdminPercentageInput = React.forwardRef<HTMLInputElement, PercentageInputProps>(
  ({ value, onChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/[^0-9.]/g, "");
      if (raw === "") {
        onChange?.(null);
        return;
      }
      const parsed = parseFloat(raw);
      onChange?.(isNaN(parsed) ? null : parsed);
    };

    return (
      <AdminTextInput
        type="text"
        inputMode="decimal"
        suffixNode={<span className="font-mono text-text-tertiary font-bold text-xs">%</span>}
        value={value === undefined || value === null ? "" : value}
        onChange={handleChange}
        ref={ref}
        placeholder="0"
        {...props}
      />
    );
  }
);
AdminPercentageInput.displayName = "AdminPercentageInput";

// ── 6. SWITCH TOGGLE (Pill Rounded) ─────────────────────────────────────────
export interface SwitchProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  className?: string;
}

export const AdminSwitch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked = false,
      onCheckedChange,
      disabled = false,
      label,
      description,
      className,
    },
    ref
  ) => {
    return (
      <div className={cn("inline-flex items-start gap-3 py-1 select-none", className)}>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          ref={ref}
          onClick={() => onCheckedChange?.(!checked)}
          className={cn(
            "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            checked ? "bg-brand-primary" : "bg-surface-tertiary hover:bg-surface-tertiary"
          )}
        >
          <span
            className={cn(
              "pointer-events-none block h-4 w-4 rounded-full bg-surface-primary transition-transform duration-200 ease-in-out shadow-sm",
              checked ? "translate-x-4" : "translate-x-0"
            )}
          />
        </button>

        {(label || description) && (
          <div
            onClick={() => !disabled && onCheckedChange?.(!checked)}
            className="flex flex-col cursor-pointer"
          >
            {label && (
              <span className="text-[12px] font-semibold text-text-primary leading-none">
                {label}
              </span>
            )}
            {description && (
              <span className="text-[11px] text-text-tertiary leading-normal mt-1">
                {description}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }
);
AdminSwitch.displayName = "AdminSwitch";

// ── 7. MULTI-SELECT CON CHIPS Y BUSCADOR ─────────────────────────────────────
export interface OptionItem {
  value: string;
  label: string;
}

export interface MultiSelectProps {
  options: OptionItem[];
  value?: string[];
  onChange?: (val: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const AdminMultiSelect = React.forwardRef<HTMLDivElement, MultiSelectProps>(
  (
    {
      options,
      value = [],
      onChange,
      placeholder = "Seleccionar opciones...",
      disabled,
    },
    ref
  ) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (val: string) => {
      if (value.includes(val)) {
        onChange?.(value.filter((v) => v !== val));
      } else {
        onChange?.([...value, val]);
      }
    };

    const handleRemove = (val: string, e: React.MouseEvent) => {
      e.stopPropagation();
      onChange?.(value.filter((v) => v !== val));
    };

    const filtered = options.filter((o) =>
      o.label.toLowerCase().includes(search.toLowerCase())
    );

    return (
      <div className="relative w-full" ref={containerRef}>
        <div
          ref={ref}
          onClick={() => !disabled && setOpen(!open)}
          className={cn(
            "min-h-[38px] w-full border border-border-primary bg-surface-primary p-1.5 flex flex-wrap items-center gap-1.5 cursor-pointer transition-all focus-within:border-brand-primary focus-within:ring-1 focus-within:ring-brand-primary/10",
            disabled && "bg-surface-secondary/70 text-text-tertiary cursor-not-allowed opacity-60 border-border-primary",
            open && "border-brand-primary"
          )}
        >
          {value.length === 0 && (
            <span className="text-[13px] text-text-tertiary pl-1.5 select-none">
              {placeholder}
            </span>
          )}
          {value.map((v) => {
            const opt = options.find((o) => o.value === v);
            return (
              <span
                key={v}
                className="bg-surface-secondary border border-border-primary text-text-secondary text-[11px] font-medium px-2 py-0.5 flex items-center gap-1 select-none"
              >
                {opt ? opt.label : v}
                <button
                  type="button"
                  onClick={(e) => handleRemove(v, e)}
                  className="text-text-tertiary hover:text-status-error transition-colors focus:outline-none ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>

        {open && !disabled && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-surface-primary border border-border-primary shadow-lg">
            <div className="p-2 border-b border-border-secondary flex items-center gap-2 bg-brand-secondary-light/50">
              <Search className="w-3.5 h-3.5 text-text-tertiary shrink-0" />
              <input
                type="text"
                className="w-full text-[12px] bg-transparent outline-none placeholder:text-text-tertiary"
                placeholder="Buscar opciones..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
              />
            </div>
            <div className="max-h-48 overflow-y-auto slim-scrollbar divide-y divide-border-secondary">
              {filtered.length === 0 ? (
                <div className="p-3 text-center text-text-tertiary text-[12px]">
                  No se encontraron resultados
                </div>
              ) : (
                filtered.map((opt) => {
                  const isSelected = value.includes(opt.value);
                  return (
                    <div
                      key={opt.value}
                      onClick={() => handleSelect(opt.value)}
                      className={cn(
                        "p-2.5 text-[12px] flex items-center justify-between cursor-pointer hover:bg-brand-secondary-light transition-colors",
                        isSelected && "font-semibold bg-brand-secondary-light text-text-primary"
                      )}
                    >
                      <span>{opt.label}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-text-primary" />}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);
AdminMultiSelect.displayName = "AdminMultiSelect";

// ── 8. GESTOR DE SUBIDA DE IMÁGENES / ARCHIVOS CON DRAG & DROP ──────────────
export interface MediaFileItem {
  id: string;
  url: string;
  name?: string;
  size?: number;
}

export interface MediaUploadProps {
  value?: MediaFileItem[];
  onChange?: (files: MediaFileItem[]) => void;
  maxFiles?: number;
  maxSizeMb?: number;
  acceptedTypes?: string[];
  disabled?: boolean;
}

export const AdminMediaDropzone = React.forwardRef<HTMLDivElement, MediaUploadProps>(
  (
    {
      value = [],
      onChange,
      maxFiles = 10,
      maxSizeMb = 5,
      acceptedTypes = ["image/jpeg", "image/png", "image/webp"],
      disabled,
    },
    ref
  ) => {
    const [dragOver, setDragOver] = useState(false);

    const handleFiles = (files: FileList | null) => {
      if (!files || disabled) return;

      const newItems: MediaFileItem[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > maxSizeMb * 1024 * 1024) {
          alert(`El archivo ${file.name} excede los ${maxSizeMb}MB permitidos.`);
          continue;
        }

        const fakeUrl = URL.createObjectURL(file);
        newItems.push({
          id: Math.random().toString(36).substring(2, 9),
          url: fakeUrl,
          name: file.name,
          size: file.size,
        });
      }

      if (value.length + newItems.length > maxFiles) {
        alert(`No puedes subir más de ${maxFiles} archivos.`);
        return;
      }

      onChange?.([...value, ...newItems]);
    };

    const removeFile = (id: string) => {
      onChange?.(value.filter((f) => f.id !== id));
    };

    return (
      <div className="space-y-3 w-full" ref={ref}>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={cn(
            "border-2 border-dashed border-border-primary bg-brand-secondary-light/50 p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors relative",
            dragOver && "border-brand-primary bg-surface-secondary",
            disabled && "cursor-not-allowed opacity-50 bg-surface-secondary"
          )}
        >
          <input
            type="file"
            multiple
            disabled={disabled}
            accept={acceptedTypes.join(",")}
            onChange={(e) => handleFiles(e.target.files)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          />
          <UploadCloud className="w-8 h-8 text-text-tertiary mb-2" />
          <p className="text-[13px] font-medium text-text-secondary">
            Arrastra tus archivos aquí o <span className="text-text-primary underline font-semibold">explora en tu equipo</span>
          </p>
          <p className="text-[11px] text-text-tertiary mt-1">
            Formatos soportados: JPG, PNG, WebP hasta {maxSizeMb}MB por archivo. Máximo {maxFiles} archivos.
          </p>
        </div>

        {value.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-1">
            {value.map((item, idx) => (
              <div
                key={item.id}
                className="group relative border border-border-primary bg-surface-primary aspect-square overflow-hidden flex items-center justify-center"
              >
                <Image
                  src={item.url}
                  alt={item.name || "Imagen subida"}
                  fill
                  unoptimized
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-10">
                  <button
                    type="button"
                    onClick={() => removeFile(item.id)}
                    className="p-1.5 bg-status-error text-white hover:bg-status-error transition-colors"
                    title="Eliminar archivo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {idx === 0 && (
                  <span className="absolute top-1 left-1 z-10 bg-brand-primary text-white text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wider">
                    Principal
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
);
AdminMediaDropzone.displayName = "AdminMediaDropzone";
// File: frontend/components/admin/ui/table/AdminDataTableColumnHeader.tsx
"use client";

import { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AdminDataTableColumnHeaderProps<TData, TValue> extends React.HTMLAttributes<HTMLDivElement> {
    column: Column<TData, TValue>;
    title: string;
}

export function AdminDataTableColumnHeader<TData, TValue>({ column, title, className }: AdminDataTableColumnHeaderProps<TData, TValue>) {
    if (!column.getCanSort()) {
        return <div className={cn("text-[11px] font-semibold uppercase tracking-wider text-text-tertiary", className)}>{title}</div>;
    }

    return (
        <div className={cn("flex items-center", className)}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-3 h-7 px-2 data-[state=open]:bg-surface-secondary text-[11px] font-semibold uppercase tracking-wider text-text-tertiary hover:text-text-primary transition-colors"
                    >
                        <span>{title}</span>
                        {column.getIsSorted() === "desc" ? <ArrowDown className="ml-1.5 h-3 w-3 text-text-primary" /> : column.getIsSorted() === "asc" ? <ArrowUp className="ml-1.5 h-3 w-3 text-text-primary" /> : <ChevronsUpDown className="ml-1.5 h-3 w-3 text-text-disabled opacity-0 group-hover:opacity-100" />}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[150px] bg-white border-border-primary">
                    <DropdownMenuItem onClick={() => column.toggleSorting(false)} className="text-[12px] cursor-pointer">
                        <ArrowUp className="mr-2 h-3.5 w-3.5 text-text-tertiary" /> Ascendente
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => column.toggleSorting(true)} className="text-[12px] cursor-pointer">
                        <ArrowDown className="mr-2 h-3.5 w-3.5 text-text-tertiary" /> Descendente
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-surface-secondary" />
                    <DropdownMenuItem onClick={() => column.toggleVisibility(false)} className="text-[12px] cursor-pointer">
                        <EyeOff className="mr-2 h-3.5 w-3.5 text-text-tertiary" /> Ocultar
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
// File: frontend/src/modules/page/admin/PageTableList.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { deletePageAction } from "@/features/page/page/page.actions";
import { Edit2, Trash2, Eye, EyeOff, MoreVertical, FileText } from "lucide-react";
import { toast } from "sonner";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PageData {
    _id: string;
    title: string;
    slug: string;
    isActive: boolean;
    createdAt: string;
}

interface TableListProps {
    initialPages: PageData[];
}

export default function PageTableList({ initialPages }: TableListProps) {
    const [pages, setPages] = useState<PageData[]>(initialPages);

    const handleDelete = async (id: string) => {
        if (!confirm("¿Estás seguro de que deseas eliminar permanentemente esta página institucional?")) return;

        const result = await deletePageAction(id);
        if (result.success) {
            toast.success(result.message);
            setPages((prev) => prev.filter((p) => p._id !== id));
        } else {
            toast.error(result.message);
        }
    };

    return (
        <div className="bg-surface-primary rounded-xl border border-border-primary shadow-sm overflow-hidden">
            <Table>
                <TableHeader className="bg-surface-secondary/40">
                    <TableRow>
                        <TableHead>Título de la Página</TableHead>
                        <TableHead>Ruta Relativa (Slug)</TableHead>
                        <TableHead>Fecha de Creación</TableHead>
                        <TableHead className="text-center">Estado</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {pages.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="h-32 text-center text-text-tertiary font-medium">
                                No se encontraron páginas institucionales configuradas.
                            </TableCell>
                        </TableRow>
                    ) : (
                        pages.map((page) => (
                            <TableRow 
                                key={page._id} 
                                className="border-b border-border-primary hover:bg-surface-secondary/30 transition-colors"
                            >
                                <TableCell className="font-medium text-text-primary align-middle">
                                    <div className="flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-text-tertiary" />
                                        {page.title}
                                    </div>
                                </TableCell>

                                <TableCell className="align-middle font-mono text-xs text-text-tertiary">
                                    <span className="bg-surface-primary px-2 py-1 rounded border border-border-primary">
                                        /{page.slug}
                                    </span>
                                </TableCell>

                                <TableCell className="align-middle text-sm text-text-tertiary">
                                    {new Date(page.createdAt).toLocaleDateString("es-ES", {
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric",
                                    })}
                                </TableCell>

                                <TableCell className="text-center align-middle">
                                    {page.isActive ? (
                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-status-success-text bg-status-success-light dark:bg-status-success/30 dark:text-status-success-text px-2 py-0.5 rounded-md border border-status-success dark:border-status-success/50">
                                            <Eye className="w-3 h-3" /> Visible
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-text-tertiary bg-surface-secondary px-2 py-0.5 rounded-md border border-border-primary">
                                            <EyeOff className="w-3 h-3" /> Oculta
                                        </span>
                                    )}
                                </TableCell>

                                <TableCell className="text-right align-middle">
                                    <div className="flex items-center justify-end">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger className="p-1.5 text-text-tertiary hover:text-text-primary hover:bg-surface-secondary rounded-lg transition-colors outline-none">
                                                <MoreVertical className="w-4 h-4" />
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-40">
                                                <DropdownMenuLabel>Opciones</DropdownMenuLabel>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem asChild className="cursor-pointer">
                                                    <Link href={`/admin/pages/${page._id}`} className="flex items-center gap-2 w-full">
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                        <span>Editar</span>
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem 
                                                    onClick={() => handleDelete(page._id)} 
                                                    className="flex items-center gap-2 text-status-error focus:text-status-error focus:bg-status-error/10 cursor-pointer"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                    <span>Eliminar</span>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
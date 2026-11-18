"use client";

import type { Brand } from "@/features/brand/schemas/brand.schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import BrandDialog from "@/features/brand/components/admin/brands/BrandDialog";
import Image from "next/image";

export default function BrandTable({ brands }: { brands: Brand[] }) {
    return (
        <div className="w-full overflow-x-auto pb-2">
            <Table className="min-w-full table-auto border-separate border-spacing-0">
                <TableHeader>
                    <TableRow>
                        <TableHead className="p-1 text-center w-[80px] text-xs font-medium">Logo</TableHead>
                        <TableHead className="p-1 text-center w-[180px] text-xs font-medium">Nombre</TableHead>
                        <TableHead className="p-1 text-center w-[180px] text-xs font-medium">Slug</TableHead>
                        <TableHead className="p-1 text-center w-[90px] text-xs font-medium">Estado</TableHead>
                        <TableHead className="p-1 text-center w-[90px] text-xs font-medium">Acciones</TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {brands.map((b) => (
                        <TableRow
                            key={b._id}
                            className="text-xs border-b hover:bg-surface-secondary/30 transition-colors"
                        >
                            <TableCell className="p-2 text-center">
                                {b.logo ? (
                                    <Image
                                        src={b.logo}
                                        alt={b.nombre}
                                        width={40}
                                        height={40}
                                        className="h-8 w-8 object-contain rounded bg-surface-secondary border"
                                    />
                                ) : (
                                    <span className="text-text-tertiary">—</span>
                                )}
                            </TableCell>

                            <TableCell className="p-2 text-center">
                                {b.nombre}
                            </TableCell>

                            <TableCell className="p-2 text-center text-text-tertiary">
                                {b.slug}
                            </TableCell>

                            <TableCell className="p-2 text-center">
                                <Badge variant={b.isActive ? "default" : "destructive"}>
                                    {b.isActive ? "Activo" : "Inactivo"}
                                </Badge>
                            </TableCell>

                            <TableCell className="p-2 text-center">
                                <BrandDialog
                                    brand={b}
                                    trigger={
                                        <Button size="sm" variant="default">
                                            Editar
                                        </Button>
                                    }
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

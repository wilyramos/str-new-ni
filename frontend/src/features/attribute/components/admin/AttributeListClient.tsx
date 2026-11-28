// File: frontend/src/features/attribute/components/admin/AttributeListClient.tsx
"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { deleteAttributeAction } from "@/features/attribute/actions/attribute-v3.actions";
import type { Attribute } from "@/features/attribute/schemas/attribute.schema";
import AdminTable, { type AdminTableColumn } from "@/components/admin/ui/table/AdminTable";
import AdminRowActions from "@/components/admin/ui/table/AdminRowActions";

export default function AttributeListClient({ data }: { data: Attribute[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = (attr: Attribute) => {
    if (!window.confirm(`¿Eliminar el atributo "${attr.label}"? No se puede si está asignado a una categoría.`)) return;
    startTransition(async () => {
      const res = await deleteAttributeAction(attr._id);
      if (res?.ok) {
        toast.success(res.message || "Atributo eliminado");
        router.refresh();
      } else {
        toast.error(res?.error || "No se pudo eliminar el atributo");
      }
    });
  };

  const columns: AdminTableColumn<Attribute>[] = [
    {
      key: "nombre",
      header: "Nombre",
      cell: (attr) => <span className="font-semibold text-text-primary">{attr.label}</span>,
    },
    {
      key: "clave",
      header: "Clave",
      hideBelow: "md",
      cell: (attr) => <span className="font-mono text-xs text-text-tertiary">{attr.key}</span>,
    },
    {
      key: "tipo",
      header: "Tipo",
      cell: (attr) => <span className="text-text-secondary">{attr.type === "color" ? "Color" : "Lista"}</span>,
    },
    {
      key: "valores",
      header: "Valores",
      align: "center",
      cell: (attr) => <span className="font-mono text-xs">{attr.values.length}</span>,
    },
    {
      key: "flags",
      header: "Usos",
      hideBelow: "lg",
      cell: (attr) => (
        <span className="text-xs text-text-tertiary">
          {[attr.isVariant && "variantes", attr.isFilterable && "filtro"].filter(Boolean).join(" · ") || "—"}
        </span>
      ),
    },
    {
      key: "acciones",
      header: "Acciones",
      align: "right",
      cell: (attr) => (
        <AdminRowActions
          actions={[
            { kind: "link", label: "Editar", icon: <Pencil size={16} />, href: `/admin/attributes/${attr._id}` },
            {
              label: "Eliminar",
              icon: <Trash2 size={16} />,
              onClick: () => handleDelete(attr),
              tone: "danger",
              disabled: isPending,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <AdminTable
      columns={columns}
      rows={data}
      getRowKey={(attr) => attr._id}
      empty={{ title: "No hay atributos", description: "Crea el primero (por ejemplo, color o talla)." }}
    />
  );
}

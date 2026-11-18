// File: frontend/src/features/attribute/components/admin/AttributeListClient.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { deleteAttributeAction } from "@/features/attribute/actions/attribute-v3.actions";
import type { Attribute } from "@/features/attribute/schemas/attribute.schema";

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

  if (data.length === 0) {
    return (
      <div className="border border-dashed border-border-primary bg-white p-8 text-center">
        <p className="text-[13px] text-text-tertiary">Aún no hay atributos. Crea el primero (Color, Talla, Memoria RAM…).</p>
      </div>
    );
  }

  return (
    <div className="border border-border-primary bg-white overflow-x-auto">
      <table className="w-full text-left text-[13px]">
        <thead className="bg-brand-secondary-light border-b border-border-primary text-text-tertiary font-semibold uppercase text-[10px] tracking-wider">
          <tr>
            <th className="py-2 px-3">Nombre</th>
            <th className="py-2 px-3">Clave</th>
            <th className="py-2 px-3">Tipo</th>
            <th className="py-2 px-3">Valores</th>
            <th className="py-2 px-3">Flags</th>
            <th className="py-2 px-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-secondary">
          {data.map((attr) => (
            <tr key={attr._id} className="hover:bg-brand-secondary-light/70">
              <td className="py-2 px-3 font-medium text-text-primary">{attr.label}</td>
              <td className="py-2 px-3 font-mono text-[12px] text-text-tertiary">{attr.key}</td>
              <td className="py-2 px-3 text-text-secondary">{attr.type === "color" ? "Color" : "Lista"}</td>
              <td className="py-2 px-3 text-text-secondary">{attr.values.length}</td>
              <td className="py-2 px-3 text-[11px] text-text-tertiary">
                {[attr.isVariant && "variantes", attr.isFilterable && "filtro"].filter(Boolean).join(" · ") || "—"}
              </td>
              <td className="py-2 px-3 text-right space-x-3">
                <Link href={`/admin/attributes/${attr._id}`} className="text-brand-primary hover:underline">
                  Editar
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(attr)}
                  disabled={isPending}
                  className="text-status-error hover:underline disabled:opacity-50"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

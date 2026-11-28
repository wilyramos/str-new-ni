// File: frontend/components/admin/categories-v3/BaseCategoryForm.tsx
"use client";

import { useMemo, useEffect } from "react";
import Link from "next/link";
import { useForm, type Path } from "react-hook-form";
import { ExternalLink } from "lucide-react";

import {
  AdminForm,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/admin/ui/form/FormRoot";
import {
  AdminTextInput,
  AdminTextarea,
  AdminSwitch,
} from "@/components/admin/ui/form/FormInputs";
import { FormSection, FormGrid } from "@/components/admin/ui/form/FormLayouts";
import { FormActions } from "@/components/admin/ui/form/FormActions";
import { FormMediaField } from "@/components/form/FormMediaField";

import type { CategoryResponse, CategoryTreeItem } from "@/features/category/schemas/category.schema";
import type { ActionState } from "@/features/category/actions/category-v3.actions";
import type { Attribute } from "@/features/attribute/schemas/attribute.schema";

export interface FormCategoryValues {
  nombre: string;
  slug: string;
  descripcion: string;
  parent: string;
  image: string;
  order: number;
  isActive: boolean;
  attributeIds: string[];
}

interface BaseCategoryFormProps {
  initialData?: CategoryResponse;
  tree: CategoryTreeItem[];
  availableAttributes: Attribute[];
  isEditing?: boolean;
  actionState: ActionState<null>;
  isPending: boolean;
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

const flattenTreeForSelect = (
  nodes: CategoryTreeItem[],
  level: number = 0,
  path: string = ""
): { id: string; name: string }[] => {
  let result: { id: string; name: string }[] = [];
  for (const node of nodes) {
    const currentPath = level === 0 ? node.nombre : `${path} > ${node.nombre}`;
    result.push({ id: node._id, name: currentPath });
    if (node.children && node.children.length > 0) {
      result = result.concat(flattenTreeForSelect(node.children, level + 1, currentPath));
    }
  }
  return result;
};

// IDs de atributos asignados, tolerando que lleguen poblados (objeto) o como ID
const toAttributeIds = (attrs: CategoryResponse["attributeIds"] | undefined): string[] =>
  (attrs ?? []).map((a) => (typeof a === "string" ? a : a._id));

export default function BaseCategoryForm({
  initialData,
  tree,
  availableAttributes,
  isEditing = false,
  actionState,
  isPending,
  onSubmit,
  onCancel,
  onDelete,
}: BaseCategoryFormProps) {
  const parentOptions = useMemo(() => {
    const flattened = flattenTreeForSelect(tree);
    if (!isEditing || !initialData) return flattened;
    return flattened.filter(
      (cat) => cat.id !== initialData._id && !cat.name.includes(initialData.nombre)
    );
  }, [tree, isEditing, initialData]);

  const form = useForm<FormCategoryValues>({
    defaultValues: {
      nombre: initialData?.nombre || "",
      slug: initialData?.slug || "",
      descripcion: initialData?.descripcion || "",
      parent: initialData?.parent ? String(typeof initialData.parent === "string" ? initialData.parent : initialData.parent._id) : "",
      image: initialData?.image || "",
      order: initialData?.order ?? 0,
      isActive: initialData?.isActive ?? true,
      attributeIds: toAttributeIds(initialData?.attributeIds),
    },
  });

  const selectedIds = form.watch("attributeIds");

  useEffect(() => {
    if (actionState?.errors) {
      Object.entries(actionState.errors).forEach(([field, messages]) => {
        form.setError(field as Path<FormCategoryValues>, {
          type: "server",
          message: messages[0],
        });
      });
    }
  }, [actionState, form]);

  const toggleAttribute = (id: string, checked: boolean) => {
    const current = form.getValues("attributeIds");
    const next = checked ? [...new Set([...current, id])] : current.filter((x) => x !== id);
    form.setValue("attributeIds", next, { shouldDirty: true });
  };

  const handleFormSubmit = (data: FormCategoryValues) => {
    const formData = new FormData();
    formData.append("nombre", data.nombre.trim());
    if (data.descripcion) formData.append("descripcion", data.descripcion.trim());
    if (data.slug) formData.append("slug", data.slug.trim());
    if (data.parent && data.parent.trim() !== "") {
      formData.append("parent", data.parent.trim());
    }
    if (data.image) formData.append("image", data.image.trim());
    formData.append("order", String(data.order));
    formData.append("isActive", String(data.isActive));
    formData.append("attributeIds", JSON.stringify([...new Set(data.attributeIds)]));
    onSubmit(formData);
  };

  return (
    <AdminForm {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* ── COLUMNA PRINCIPAL (2 COLUMNAS) ── */}
          <div className="lg:col-span-2 space-y-6">
            <FormSection
              title="Información General"
              description="Detalles descriptivos e identificadores de la categoría."
            >
              <FormField
                control={form.control}
                name="nombre"
                rules={{
                  required: "El nombre es obligatorio",
                  minLength: { value: 2, message: "Mínimo 2 caracteres" },
                  maxLength: { value: 100, message: "Máximo 100 caracteres" },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>Nombre de la Categoría</FormLabel>
                    <FormControl>
                      <AdminTextInput placeholder="Ej. Laptops y Computadoras" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="descripcion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <AdminTextarea
                        placeholder="Breve descripción visible para los clientes..."
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Opcional. Ayuda al posicionamiento SEO y navegación.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            <FormSection
              title="Atributos"
              description="Elige los atributos que aplican a esta categoría. Las definiciones se gestionan por separado y se comparten entre categorías."
              action={
                <Link
                  href="/admin/attributes"
                  target="_blank"
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-primary hover:underline"
                >
                  Gestionar atributos
                  <ExternalLink className="h-3 w-3" />
                </Link>
              }
            >
              {availableAttributes.length === 0 ? (
                <p className="text-[12px] text-text-tertiary py-2">
                  Aún no hay atributos creados. Crea uno en{" "}
                  <Link href="/admin/attributes/new" className="text-brand-primary hover:underline">
                    Atributos
                  </Link>{" "}
                  y vuelve a este formulario.
                </p>
              ) : (
                <ul className="divide-y divide-border-secondary border border-border-primary bg-surface-primary">
                  {availableAttributes.map((attr) => {
                    const checked = selectedIds.includes(attr._id);
                    return (
                      <li key={attr._id} className="flex items-start gap-3 px-3 py-2.5">
                        <input
                          id={`attr-${attr._id}`}
                          type="checkbox"
                          className="mt-1 h-4 w-4 accent-brand-primary"
                          checked={checked}
                          onChange={(e) => toggleAttribute(attr._id, e.target.checked)}
                        />
                        <label htmlFor={`attr-${attr._id}`} className="flex-1 cursor-pointer select-none">
                          <span className="block text-[13px] font-medium text-text-primary">
                            {attr.label}
                            <span className="ml-2 font-mono text-[11px] text-text-tertiary">{attr.key}</span>
                          </span>
                          <span className="block text-[11px] text-text-tertiary">
                            {attr.values.length} valor{attr.values.length !== 1 ? "es" : ""}
                            {attr.isVariant ? " · variantes" : ""}
                            {attr.isFilterable ? " · filtro" : ""}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
              {selectedIds.length > 0 && (
                <FormDescription>{selectedIds.length} atributo(s) seleccionado(s).</FormDescription>
              )}
            </FormSection>
          </div>

          {/* ── COLUMNA LATERAL (IMAGEN Y CONFIGURACIÓN) ── */}
          <div className="lg:col-span-1 space-y-6">
            <FormSection
              title="Imagen de Portada"
              description="Imagen descriptiva para banners y cabeceras de catálogo."
            >
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <FormMediaField
                        name="image"
                        folder="general"
                        defaultValue={field.value}
                        multiple={false}
                        maxFiles={1}
                        accept="image"
                        onChange={(urls) => field.onChange(urls[0] || "")}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            <FormSection
              title="Estructura y Jerarquía"
              description="Ubicación de la categoría dentro del catálogo."
            >
              <FormField
                control={form.control}
                name="parent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoría Padre</FormLabel>
                    <FormControl>
                      <select
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                        className="w-full border border-border-primary bg-surface-primary px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-brand-primary"
                      >
                        <option value="">-- Categoría Raíz (Principal) --</option>
                        {parentOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormDescription>
                      Déjalo vacío para crear una categoría principal.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug Personalizado (URL)</FormLabel>
                    <FormControl>
                      <AdminTextInput placeholder="ej-laptops-computadoras" {...field} />
                    </FormControl>
                    <FormDescription>
                      Opcional. Se autogenera si se deja en blanco.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormGrid cols={1}>
                <FormField
                  control={form.control}
                  name="order"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Posición / Orden</FormLabel>
                      <FormControl>
                        <AdminTextInput
                          type="number"
                          placeholder="0"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormGrid>

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <AdminSwitch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    label="Categoría Activa"
                    description="Controla la visibilidad pública en el catálogo."
                  />
                )}
              />
            </FormSection>
          </div>
        </div>

        {/* ── BARRA INFERIOR DE ACCIONES ── */}
        <FormActions
          isPending={isPending}
          onCancel={onCancel}
          onDelete={onDelete}
          showDelete={isEditing && Boolean(onDelete)}
          saveLabel={isEditing ? "Guardar cambios" : "Crear Categoría"}
        />
      </form>
    </AdminForm>
  );
}

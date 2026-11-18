// File: frontend/src/features/attribute/components/admin/BaseAttributeForm.tsx
"use client";

import { useEffect } from "react";
import { useFieldArray, useForm, type Path } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";

import {
  AdminForm,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/admin/ui/form/FormRoot";
import { AdminTextInput, AdminSwitch } from "@/components/admin/ui/form/FormInputs";
import { FormSection } from "@/components/admin/ui/form/FormLayouts";
import { FormActions } from "@/components/admin/ui/form/FormActions";
import { FormMediaField } from "@/components/form/FormMediaField";
import { Button } from "@/components/ui/button";

import type { Attribute } from "@/features/attribute/schemas/attribute.schema";
import type { AttributeActionState } from "@/features/attribute/actions/attribute-v3.actions";

export interface FormAttributeValues {
  key: string;
  label: string;
  type: "select" | "color";
  isFilterable: boolean;
  isVariant: boolean;
  icon: string;
  values: { label: string; colorHex: string }[];
}

interface BaseAttributeFormProps {
  initialData?: Attribute;
  isEditing?: boolean;
  actionState: AttributeActionState<null>;
  isPending: boolean;
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

const DEFAULT_COLOR = "#cccccc";

export default function BaseAttributeForm({
  initialData,
  isEditing = false,
  actionState,
  isPending,
  onSubmit,
  onCancel,
  onDelete,
}: BaseAttributeFormProps) {
  const form = useForm<FormAttributeValues>({
    defaultValues: {
      key: initialData?.key || "",
      label: initialData?.label || "",
      type: initialData?.type || "select",
      isFilterable: initialData?.isFilterable ?? true,
      isVariant: initialData?.isVariant ?? false,
      icon: initialData?.icon || "",
      values: initialData?.values.map((v) => ({ label: v.label, colorHex: v.colorHex || DEFAULT_COLOR })) ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "values" });
  const isColor = form.watch("type") === "color";

  useEffect(() => {
    if (actionState?.errors) {
      Object.entries(actionState.errors).forEach(([field, messages]) => {
        form.setError(field as Path<FormAttributeValues>, { type: "server", message: messages[0] });
      });
    }
  }, [actionState, form]);

  const handleFormSubmit = (data: FormAttributeValues) => {
    const formData = new FormData();
    if (!isEditing) formData.append("key", data.key.trim());
    formData.append("label", data.label.trim());
    formData.append("type", data.type);
    formData.append("isFilterable", String(data.isFilterable));
    formData.append("isVariant", String(data.isVariant));
    if (data.icon) formData.append("icon", data.icon.trim());

    // Valores: se descartan filas vacías y duplicados (sin distinguir mayúsculas)
    const seen = new Set<string>();
    const values = data.values
      .map((v) => ({ label: v.label.trim(), colorHex: data.type === "color" ? v.colorHex : null }))
      .filter((v) => {
        const k = v.label.toLowerCase();
        if (!v.label || seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    formData.append("values", JSON.stringify(values));
    onSubmit(formData);
  };

  return (
    <AdminForm {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <FormSection
          title="Definición"
          description="El nombre se muestra en el catálogo. La clave identifica al atributo en los productos y no se puede cambiar después."
        >
          {!isEditing && (
            <FormField
              control={form.control}
              name="key"
              rules={{
                required: "La clave es obligatoria",
                pattern: { value: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, message: "Use minúsculas, números y guiones" },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>Clave</FormLabel>
                  <FormControl>
                    <AdminTextInput placeholder="ej. color, talla, memoria-ram" {...field} />
                  </FormControl>
                  <FormDescription>Identificador estable. Solo minúsculas, números y guiones.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="label"
            rules={{ required: "El nombre es obligatorio", minLength: { value: 2, message: "Mínimo 2 caracteres" } }}
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Nombre</FormLabel>
                <FormControl>
                  <AdminTextInput placeholder="ej. Color, Memoria RAM" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo</FormLabel>
                <FormControl>
                  <select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    className="w-full border border-border-primary bg-white px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-brand-primary"
                  >
                    <option value="select">Lista de opciones</option>
                    <option value="color">Color (con muestra)</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex items-center gap-6">
            <FormField
              control={form.control}
              name="isVariant"
              render={({ field }) => (
                <AdminSwitch checked={field.value} onCheckedChange={field.onChange} label="Define variantes" />
              )}
            />
            <FormField
              control={form.control}
              name="isFilterable"
              render={({ field }) => (
                <AdminSwitch checked={field.value} onCheckedChange={field.onChange} label="Visible en filtros" />
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="icon"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <FormMediaField
                    name="icon"
                    folder="general"
                    label="Ícono del atributo"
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
          title="Valores"
          description={
            isColor
              ? "Cada color lleva su muestra. Se usa para mostrar el swatch en la tienda."
              : "Opciones disponibles para este atributo."
          }
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => append({ label: "", colorHex: DEFAULT_COLOR })}>
              <Plus />
              Añadir valor
            </Button>
          }
        >
          {fields.length === 0 ? (
            <p className="text-[12px] text-text-tertiary py-2">Aún no hay valores. Añade al menos uno.</p>
          ) : (
            <ul className="divide-y divide-border-secondary border border-border-primary bg-white">
              {fields.map((item, idx) => (
                <li key={item.id} className="flex items-center gap-3 px-3 py-2">
                  <div className="flex-1">
                    <FormField
                      control={form.control}
                      name={`values.${idx}.label`}
                      rules={{ required: "El valor no puede estar vacío" }}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <AdminTextInput placeholder="ej. Azul marino, 16GB" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  {isColor && (
                    <FormField
                      control={form.control}
                      name={`values.${idx}.colorHex`}
                      render={({ field }) => (
                        <input
                          type="color"
                          aria-label="Color del valor"
                          value={field.value || DEFAULT_COLOR}
                          onChange={(e) => field.onChange(e.target.value)}
                          className="h-9 w-12 cursor-pointer border border-border-primary bg-white p-1"
                        />
                      )}
                    />
                  )}
                  <Button type="button" variant="ghost" size="icon" onClick={() => remove(idx)} title="Eliminar valor">
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </FormSection>

        <FormActions
          isPending={isPending}
          onCancel={onCancel}
          onDelete={onDelete}
          showDelete={isEditing && Boolean(onDelete)}
          saveLabel={isEditing ? "Guardar cambios" : "Crear atributo"}
        />
      </form>
    </AdminForm>
  );
}

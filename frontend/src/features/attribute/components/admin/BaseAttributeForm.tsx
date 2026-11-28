// File: frontend/src/features/attribute/components/admin/BaseAttributeForm.tsx
"use client";

import { useEffect } from "react";
import { useFieldArray, useForm, type Path } from "react-hook-form";
import { Plus, Ruler, Trash2, X } from "lucide-react";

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

import {
  ATTRIBUTE_TYPES,
  ATTRIBUTE_TYPE_LABELS,
  type Attribute,
  type AttributeType,
} from "@/features/attribute/schemas/attribute.schema";
import type { AttributeActionState } from "@/features/attribute/actions/attribute-v3.actions";

export interface FormAttributeValues {
  key: string;
  label: string;
  type: AttributeType;
  isFilterable: boolean;
  isVariant: boolean;
  icon: string;
  /**
   * key: clave guardada en los productos (solo valores ya existentes; se conserva al renombrar).
   * sizes: celdas de la guía de tallas para este valor (una por columna).
   */
  values: { key?: string; label: string; colorHex: string; sizes: string[] }[];
  guideColumns: string[];
  howToMeasure: string;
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
const MAX_GUIDE_COLUMNS = 10;

/** Columnas sugeridas para empezar una guía de tallas. */
const GUIDE_TEMPLATES: { label: string; columns: string[] }[] = [
  { label: "Ropa", columns: ["Internacional", "EU", "IT", "UK", "US", "Pecho (cm)", "Cintura (cm)", "Cadera (cm)"] },
  { label: "Calzado", columns: ["EU", "UK", "US", "Longitud del pie (cm)"] },
  { label: "Anillos", columns: ["EU", "US", "Diámetro (mm)", "Circunferencia (mm)"] },
];

/** Misma regla que el backend para generar la clave de un valor a partir de su texto. */
const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function BaseAttributeForm({
  initialData,
  isEditing = false,
  actionState,
  isPending,
  onSubmit,
  onCancel,
  onDelete,
}: BaseAttributeFormProps) {
  const guide = initialData?.sizeGuide;
  const guideColumns = guide?.columns ?? [];

  const form = useForm<FormAttributeValues>({
    defaultValues: {
      key: initialData?.key || "",
      label: initialData?.label || "",
      type: initialData?.type || "select",
      isFilterable: initialData?.isFilterable ?? true,
      isVariant: initialData?.isVariant ?? false,
      icon: initialData?.icon || "",
      values:
        initialData?.values.map((v) => {
          const row = guide?.rows.find((r) => r.value === v.key);
          return {
            key: v.key,
            label: v.label,
            colorHex: v.colorHex || DEFAULT_COLOR,
            sizes: guideColumns.map((_, i) => row?.cells[i] ?? ""),
          };
        }) ?? [],
      guideColumns,
      howToMeasure: guide?.howToMeasure ?? "",
    },
  });

  const { fields, append, remove, move } = useFieldArray({ control: form.control, name: "values" });
  const type = form.watch("type");
  const isColor = type === "color";
  const isSize = type === "size";
  const columns = form.watch("guideColumns");
  const values = form.watch("values");

  useEffect(() => {
    if (actionState?.errors) {
      Object.entries(actionState.errors).forEach(([field, messages]) => {
        form.setError(field as Path<FormAttributeValues>, { type: "server", message: messages[0] });
      });
    }
  }, [actionState, form]);

  // ── Columnas de la guía: añadir/quitar mantiene alineadas las celdas de cada talla ──
  const setColumns = (next: string[], transformRow: (sizes: string[]) => string[]) => {
    form.setValue("guideColumns", next, { shouldDirty: true });
    form.getValues("values").forEach((v, i) =>
      form.setValue(`values.${i}.sizes`, transformRow(v.sizes ?? []), { shouldDirty: true }),
    );
  };
  const addColumn = (name = "") => setColumns([...columns, name], (sizes) => [...sizes, ""]);
  const removeColumn = (index: number) =>
    setColumns(columns.filter((_, i) => i !== index), (sizes) => sizes.filter((_, i) => i !== index));
  const applyTemplate = (template: string[]) =>
    setColumns(template, (sizes) => template.map((_, i) => sizes[i] ?? ""));

  const handleFormSubmit = (data: FormAttributeValues) => {
    const formData = new FormData();
    if (!isEditing) formData.append("key", data.key.trim());
    formData.append("label", data.label.trim());
    formData.append("type", data.type);
    formData.append("isFilterable", String(data.isFilterable));
    formData.append("isVariant", String(data.isVariant));
    if (data.icon) formData.append("icon", data.icon.trim());

    // Valores: se descartan filas vacías y duplicados (misma clave)
    const seen = new Set<string>();
    const kept = data.values.filter((v) => {
      const k = v.key || slugify(v.label);
      if (!v.label.trim() || !k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    formData.append(
      "values",
      JSON.stringify(
        kept.map((v) => ({
          // Valor existente: se envía su clave para que renombrarlo no rompa los productos que lo usan.
          ...(v.key ? { key: v.key } : {}),
          label: v.label.trim(),
          colorHex: data.type === "color" ? v.colorHex : null,
        })),
      ),
    );

    // Guía de tallas: solo para tipo talla y con al menos una columna con nombre.
    const cols = data.guideColumns.map((c) => c.trim());
    const usedCols = cols.map((c, i) => (c ? i : -1)).filter((i) => i >= 0);
    const sizeGuide =
      data.type === "size" && usedCols.length > 0
        ? {
            columns: usedCols.map((i) => cols[i]),
            rows: kept
              .map((v) => ({ value: v.key || slugify(v.label), cells: usedCols.map((i) => (v.sizes?.[i] ?? "").trim()) }))
              .filter((r) => r.cells.some(Boolean)),
            howToMeasure: data.howToMeasure.trim(),
          }
        : null;
    formData.append("sizeGuide", JSON.stringify(sizeGuide));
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
                    <AdminTextInput placeholder="ej. color, talla, talla-calzado" {...field} />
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
                  <AdminTextInput placeholder="ej. Color, Talla, Talla de calzado" {...field} />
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
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      // Una talla casi siempre define variantes.
                      if (e.target.value === "size") form.setValue("isVariant", true);
                    }}
                    className="w-full border border-border-primary bg-surface-primary px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-brand-primary"
                  >
                    {ATTRIBUTE_TYPES.map((t) => (
                      <option key={t} value={t}>{ATTRIBUTE_TYPE_LABELS[t]}</option>
                    ))}
                  </select>
                </FormControl>
                <FormDescription>
                  {isSize
                    ? "La tienda muestra un selector de tallas con disponibilidad y la guía de tallas en las categorías que usen este atributo."
                    : "Lista: opciones de texto. Color: con muestra de color."}
                </FormDescription>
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
              : isSize
                ? "Tallas en el orden en que se mostrarán (de menor a mayor)."
                : "Opciones disponibles para este atributo."
          }
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ label: "", colorHex: DEFAULT_COLOR, sizes: columns.map(() => "") })}
            >
              <Plus />
              {isSize ? "Añadir talla" : "Añadir valor"}
            </Button>
          }
        >
          {fields.length === 0 ? (
            <p className="text-[12px] text-text-tertiary py-2">Aún no hay valores. Añade al menos uno.</p>
          ) : (
            <ul className="divide-y divide-border-secondary border border-border-primary bg-surface-primary">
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
                            <AdminTextInput placeholder={isSize ? "ej. XS, S, M, 38, 39" : "ej. Azul marino, 16GB"} {...field} />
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
                          className="h-9 w-12 cursor-pointer border border-border-primary bg-surface-primary p-1"
                        />
                      )}
                    />
                  )}
                  {isSize && (
                    <div className="flex">
                      <Button type="button" variant="ghost" size="icon" disabled={idx === 0} onClick={() => move(idx, idx - 1)} title="Subir">
                        ↑
                      </Button>
                      <Button type="button" variant="ghost" size="icon" disabled={idx === fields.length - 1} onClick={() => move(idx, idx + 1)} title="Bajar">
                        ↓
                      </Button>
                    </div>
                  )}
                  <Button type="button" variant="ghost" size="icon" onClick={() => remove(idx)} title="Eliminar valor">
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </FormSection>

        {isSize && (
          <FormSection
            title="Guía de tallas"
            description="Tabla que ve el cliente al pulsar «Guía de tallas»: equivalencias por región y medidas. Las columnas con «(cm)» se pueden ver también en pulgadas."
            action={
              <Button type="button" variant="outline" size="sm" disabled={columns.length >= MAX_GUIDE_COLUMNS} onClick={() => addColumn()}>
                <Plus />
                Añadir columna
              </Button>
            }
          >
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-text-tertiary">
              <Ruler className="size-3.5" />
              Empezar con una plantilla:
              {GUIDE_TEMPLATES.map((t) => (
                <Button key={t.label} type="button" variant="outline" size="sm" onClick={() => applyTemplate(t.columns)}>
                  {t.label}
                </Button>
              ))}
            </div>

            {columns.length === 0 ? (
              <p className="py-2 text-[12px] text-text-tertiary">Sin guía. Elige una plantilla o añade columnas.</p>
            ) : fields.length === 0 ? (
              <p className="py-2 text-[12px] text-text-tertiary">Añade tallas para completar la tabla.</p>
            ) : (
              <div className="overflow-x-auto border border-border-primary">
                <table className="w-full min-w-max border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-surface-secondary">
                      <th className="border-b border-border-primary px-2 py-2 text-left text-[11px] font-semibold uppercase text-text-tertiary">
                        Talla
                      </th>
                      {columns.map((_, ci) => (
                        <th key={ci} className="border-b border-l border-border-primary p-1">
                          <div className="flex items-center gap-1">
                            <AdminTextInput
                              aria-label={`Nombre de la columna ${ci + 1}`}
                              placeholder="ej. EU, Pecho (cm)"
                              {...form.register(`guideColumns.${ci}` as const)}
                            />
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeColumn(ci)} title="Quitar columna">
                              <X />
                            </Button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((item, ri) => (
                      <tr key={item.id} className="border-t border-border-primary">
                        <td className="px-2 py-1 font-medium text-text-primary">{values[ri]?.label || "—"}</td>
                        {columns.map((_, ci) => (
                          <td key={ci} className="border-l border-border-primary p-1">
                            <AdminTextInput
                              aria-label={`${values[ri]?.label ?? "Talla"} · ${columns[ci] || `columna ${ci + 1}`}`}
                              {...form.register(`values.${ri}.sizes.${ci}` as const)}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <FormField
              control={form.control}
              name="howToMeasure"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cómo medirse</FormLabel>
                  <FormControl>
                    <textarea
                      rows={4}
                      placeholder="Pecho: mide el contorno por la parte más ancha..."
                      className="w-full border border-border-primary bg-surface-primary px-3 py-2 text-[13px] text-text-primary focus:outline-none focus:border-brand-primary"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Una instrucción por línea. Aparece en la pestaña «Cómo medirse» de la guía.</FormDescription>
                </FormItem>
              )}
            />
          </FormSection>
        )}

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

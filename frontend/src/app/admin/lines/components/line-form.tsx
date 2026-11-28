"use client";

import { useEffect, useActionState, startTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
    lineFormSchema,
    LineFormValues,
    ProductLine,
    initialState,
    ActionState
} from "@/features/line/schemas/line.schema";
import { createLineAction, updateLineAction } from "@/features/line/actions/line/lines.actions";
import type { Brand } from "@/features/brand/schemas/brand.schema";

import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdminForm, FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/admin/ui/form/FormRoot";
import { AdminTextInput } from "@/components/admin/ui/form/FormInputs";
import { FormSection } from "@/components/admin/ui/form/FormLayouts";
import { FormActions } from "@/components/admin/ui/form/FormActions";

interface LineFormProps {
    initialData: ProductLine | null;
    brands: Brand[];
    categories: { _id: string; nombre: string }[];
    onSuccess: () => void;
}

export function LineForm({ initialData, brands, categories, onSuccess }: LineFormProps) {
    const handleServerAction = async (prevState: ActionState, formData: LineFormValues): Promise<ActionState> => {
        if (initialData) {
            return await updateLineAction(prevState, { id: initialData._id, data: formData });
        }
        return await createLineAction(prevState, formData);
    };

    const [state, formAction, isPending] = useActionState(handleServerAction, initialState);

    const methods = useForm<LineFormValues>({
        defaultValues: { nombre: "", slug: "", brand: "", category: "", isActive: true },
    });
    const { handleSubmit, reset, setError, control } = methods;

    useEffect(() => {
        if (initialData) {
            reset({
                nombre: initialData.nombre,
                slug: initialData.slug,
                brand: initialData.brand._id,
                category: initialData.category?._id || "",
                isActive: initialData.isActive,
            });
        } else {
            reset({ nombre: "", slug: "", brand: "", category: "", isActive: true });
        }
    }, [initialData, reset]);

    useEffect(() => {
        if (state.timestamp) {
            if (state.success) {
                toast.success(state.message);
                onSuccess();
            } else {
                toast.error(state.message);
            }
        }
    }, [state, onSuccess]);

    const onSubmit = (data: LineFormValues) => {
        const cleanData = {
            ...data,
            slug: data.slug === "" ? undefined : data.slug,
            category: data.category === "" ? undefined : data.category,
        };

        const validation = lineFormSchema.safeParse(cleanData);
        if (!validation.success) {
            let firstErrorMessage = "";
            validation.error.issues.forEach((issue, index) => {
                const fieldName = issue.path[0] as keyof LineFormValues;
                setError(fieldName, { message: issue.message });
                if (index === 0) firstErrorMessage = issue.message;
            });
            toast.error(firstErrorMessage || "Revisa los campos del formulario");
            return;
        }

        startTransition(() => {
            formAction(cleanData);
        });
    };

    return (
        <AdminForm {...methods}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <FormSection title="Datos de la línea" description="Agrupación de productos dentro de una marca.">
                    <FormField
                        control={control}
                        name="nombre"
                        render={({ field }) => (
                            <FormItem className="md:col-span-2">
                                <FormLabel required>Nombre</FormLabel>
                                <FormControl>
                                    <AdminTextInput placeholder="ej. Línea Premium" disabled={isPending} {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={control}
                        name="slug"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Slug</FormLabel>
                                <FormControl>
                                    <AdminTextInput placeholder="linea-premium" disabled={isPending} {...field} />
                                </FormControl>
                                <FormDescription>Opcional. Se genera a partir del nombre.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={control}
                        name="brand"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel required>Marca</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value} disabled={isPending}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Seleccionar marca" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {brands.map((b) => (
                                            <SelectItem key={b._id} value={b._id}>{b.nombre}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={control}
                        name="category"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Categoría</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value || ""} disabled={isPending}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Sin categoría" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {categories.map((c) => (
                                            <SelectItem key={c._id} value={c._id}>{c.nombre}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={control}
                        name="isActive"
                        render={({ field }) => (
                            <FormItem className="flex items-center justify-between rounded-md border border-border-primary p-3 md:col-span-2">
                                <div>
                                    <FormLabel>Activa</FormLabel>
                                    <FormDescription>Las líneas inactivas no aparecen en la tienda.</FormDescription>
                                </div>
                                <FormControl>
                                    <Switch checked={field.value} onCheckedChange={field.onChange} disabled={isPending} />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </FormSection>

                <FormActions isPending={isPending} saveLabel={initialData ? "Guardar cambios" : "Crear línea"} />
            </form>
        </AdminForm>
    );
}

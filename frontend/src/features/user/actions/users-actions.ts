//File: frontend/actions/users-actions.ts

"use server";

import { revalidatePath } from "next/cache";
import { verifySession } from "@/auth/dal";
import { userService } from "@/features/user/services/user-v3.service";
import {
    CreateClientFormSchema,
    UpdateProfileFormSchema,
    UpdateRoleFormSchema,
    UpdatePasswordFormSchema,
    type UserRole,
} from "@/features/user/schemas/user.schema";

export interface ActionState {
    success: boolean;
    error?: string;
    data?: unknown;
}

const errorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

/**
 * Crear un cliente desde el panel administrativo
 */
export async function createClientAction(
    _prevState: ActionState,
    formData: FormData
): Promise<ActionState> {
    const validatedFields = CreateClientFormSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return {
            success: false,
            error: validatedFields.error.flatten().fieldErrors.nombre?.[0] || "Datos de cliente inválidos",
        };
    }

    try {
        const { token } = await verifySession();
        const user = await userService.createClient(validatedFields.data, token);
        revalidatePath("/admin/users");
        return { success: true, data: user };
    } catch (error) {
        return { success: false, error: errorMessage(error, "Error inesperado al crear el cliente") };
    }
}

/**
 * Actualizar el perfil propio del usuario autenticado
 */
export async function updateOwnProfileAction(
    _prevState: ActionState,
    formData: FormData
): Promise<ActionState> {
    const validatedFields = UpdateProfileFormSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return {
            success: false,
            error: "Asegúrate de rellenar adecuadamente los campos obligatorios del perfil",
        };
    }

    try {
        const { token } = await verifySession();
        const user = await userService.updateProfile(validatedFields.data, token);
        revalidatePath("/profile");
        return { success: true, data: user };
    } catch (error) {
        return { success: false, error: errorMessage(error, "Ocurrió un error al procesar la actualización del perfil") };
    }
}

/**
 * Cambiar el rol de un usuario (solo administradores)
 */
export async function updateUserRoleAction(
    userId: string,
    _prevState: ActionState,
    formData: FormData
): Promise<ActionState> {
    const validatedFields = UpdateRoleFormSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success || !userId) {
        return { success: false, error: "El rol seleccionado no pertenece a los privilegios válidos" };
    }

    try {
        const { token } = await verifySession();
        const user = await userService.updateRole(userId, validatedFields.data.rol as UserRole, token);
        revalidatePath("/admin/users");
        return { success: true, data: user };
    } catch (error) {
        return { success: false, error: errorMessage(error, "No se pudo actualizar el rol debido a un error de red") };
    }
}

/**
 * Dar de baja lógica a un usuario desde el listado
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- firma mantenida para compatibilidad con los callers
export async function softDeleteUserAction(userId: string, _prevState: ActionState): Promise<ActionState> {
    if (!userId) {
        return { success: false, error: "Identificador de usuario inválido o inexistente" };
    }

    try {
        const { token } = await verifySession();
        const result = await userService.softDelete(userId, token);
        revalidatePath("/admin/users");
        return { success: true, data: result };
    } catch (error) {
        return { success: false, error: errorMessage(error, "Error interno al ejecutar la baja en el servidor") };
    }
}

/**
 * Cambiar la contraseña del usuario autenticado
 */
export async function changeOwnPasswordAction(
    _prevState: ActionState,
    formData: FormData
): Promise<ActionState> {
    const rawFields: Record<string, string> = {};
    formData.forEach((value, key) => {
        if (typeof value === "string") rawFields[key] = value;
    });

    const validatedFields = UpdatePasswordFormSchema.safeParse(rawFields);

    if (!validatedFields.success) {
        const fieldErrors = validatedFields.error.flatten().fieldErrors;
        return {
            success: false,
            error:
                fieldErrors.currentPassword?.[0] ||
                fieldErrors.password?.[0] ||
                fieldErrors.confirmPassword?.[0] ||
                "Las contraseñas provistas son inválidas.",
        };
    }

    try {
        const { token } = await verifySession();
        const result = await userService.changePassword(
            {
                currentPassword: validatedFields.data.currentPassword,
                newPassword: validatedFields.data.password,
            },
            token
        );
        return { success: true, data: result };
    } catch (error) {
        return { success: false, error: errorMessage(error, "Error al intentar cambiar la contraseña") };
    }
}

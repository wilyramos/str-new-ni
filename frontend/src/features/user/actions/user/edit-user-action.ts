//File: frontend/src/actions/user/edit-user-action.ts

"use server"

import getToken from "@/auth/token"
import { revalidatePath } from "next/cache"
import { UpdateProfileDTOSchema } from "@/features/user/schemas/user.schema"
import { userService } from "@/features/user/services/user-v3.service"

type ActionStateType = {
    errors: string[],
    success: string
}

// El perfil v3 no permite cambiar el email: el campo no se envía
export async function EditUserAction(prevState: ActionStateType, formData: FormData) {

    const userData = {
        nombre: formData.get("nombre"),
        apellidos: formData.get("apellidos"),
        tipoDocumento: formData.get("tipoDocumento"),
        numeroDocumento: formData.get("numeroDocumento"),
        telefono: formData.get("telefono"),
    }

    const parsed = UpdateProfileDTOSchema.safeParse(userData)
    if (!parsed.success) {
        return {
            errors: parsed.error.errors.map(err => err.message),
            success: ""
        }
    }

    const token = await getToken()
    if (!token) {
        return {
            errors: ["No se ha encontrado el token de autenticación"],
            success: ""
        }
    }

    try {
        await userService.updateProfile(parsed.data, token)
    } catch (error) {
        return {
            errors: [error instanceof Error ? error.message : "No se pudo actualizar el perfil"],
            success: ""
        }
    }

    revalidatePath("/profile")

    return {
        errors: [],
        success: "Perfil actualizado correctamente"
    }
}

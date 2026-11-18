"use server"

import { CheckoutRegisterSchema } from "@/schemas/auth";
import { ErrorResponseSchema } from "@/schemas/common";

type SuccessResponse = {
    message: string,
    userId: string,
}

export type ActionStateType = {
    errors: string[],
    success: SuccessResponse | null
}


export async function createUserAction(prevState: ActionStateType, formData: FormData) {

    // Creation object with only the data we need
    const registerData = {
        nombre: formData.get('nombre'),
        apellidos: formData.get('apellidos'),
        tipoDocumento: formData.get('tipoDocumento'),
        numeroDocumento: formData.get('numeroDocumento'),
        email: formData.get('email'),
        telefono: formData.get('telefono'),
    }

    console.log("rregg", registerData)

    // Validate the data using Zod
    const validationResult = CheckoutRegisterSchema.safeParse(registerData);
    
    if (!validationResult.success) {
        const errors = validationResult.error.errors.map(error => error.message);
        return {
            errors,
            success: null,
        }
    };

    const url = `${process.env.API_URL}/auth/v3/create-user`;
    const req = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            nombre: validationResult.data.nombre,
            apellidos: validationResult.data.apellidos,
            tipoDocumento: validationResult.data.tipoDocumento,
            numeroDocumento: validationResult.data.numeroDocumento,
            email: validationResult.data.email,
            telefono: validationResult.data.telefono,
        }),
    });

    if (!req.ok) {
        const errorData = await req.json();
        return {
            errors: [errorData.message],
            success: null,
        }
    }

    const data = await req.json();

    console.log('data:', data);
    return {
        errors: [],
        success: {
            message: data.message,
            userId: data.data.userId,
        }
    }
}
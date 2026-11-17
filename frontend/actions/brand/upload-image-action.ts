"use server"

import getToken from "@/src/auth/token";
import { ImageSchema } from "@/src/schemas";


export async function uploadImageBrand(formData: FormData) {

    const token = await getToken();

    const url = `${process.env.API_URL}/brands/upload-image`;
    const req = await fetch(url, {
        method: 'POST',
        body: formData,
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });
    

    const json = await req.json();
    if (!req.ok) {
        throw new Error(json?.message || "Error al subir la imagen");
    }

    // El backend responde { success, message, data: { image } }
    const success = ImageSchema.parse(json.data);

    return success;
}
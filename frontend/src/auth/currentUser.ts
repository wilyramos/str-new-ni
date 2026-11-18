//src/auth/currentUser.ts
import "server-only";
import getToken from "./token";
import { userService } from "@/features/user/services/user-v3.service";

// Usuario autenticado (perfil v3). Devuelve null si no hay sesión o el token no es válido.
export async function getCurrentUser() {
    const token = await getToken();
    if (!token) return null;

    try {
        return await userService.getProfile(token);
    } catch {
        return null;
    }
}

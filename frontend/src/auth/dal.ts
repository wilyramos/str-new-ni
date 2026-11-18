// src/auth/dal.ts
import "server-only"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"
import { userService } from "@/features/user/services/user-v3.service"

// Obtiene la sesión de forma segura sin disparar redirecciones automáticas
export const getSession = cache(async () => {
    const token = (await cookies()).get("ecommerce-token")?.value
    if (!token) return null

    try {
        const user = await userService.getProfile(token)
        return { user, token, isAuth: true }
    } catch (error) {
        console.log("Error fetching session:", error)
        return null
    }
})

export const verifySession = cache(async () => {
    const session = await getSession()
    if (!session) redirect("/auth/login")
    return session
})

export const getTokenOptional = cache(async (): Promise<string | undefined> => {
    const token = (await cookies()).get("ecommerce-token")?.value
    return token
})

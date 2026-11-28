// File: frontend/src/app/(store)/auth/new-password/page.tsx
// Ruta antigua: la recuperación vive en /auth/reset-password (conserva el token).
import { redirect } from "next/navigation";

export default async function NewPasswordRedirect({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
    const { token } = await searchParams;
    redirect(token ? `/auth/reset-password?token=${encodeURIComponent(token)}` : "/auth/reset-password");
}

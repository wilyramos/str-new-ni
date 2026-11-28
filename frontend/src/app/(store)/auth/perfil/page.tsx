// File: frontend/src/app/(store)/auth/perfil/page.tsx
// El perfil del cliente vive en /profile.
import { redirect } from "next/navigation";

export default function PerfilRedirect() {
    redirect("/profile");
}

// File: frontend/src/app/(store)/auth/confirm-account/page.tsx
// Las cuentas se activan al registrarse (no hay confirmación por correo): se envía al login.
import { redirect } from "next/navigation";

export default function ConfirmAccountRedirect() {
    redirect("/auth/login");
}

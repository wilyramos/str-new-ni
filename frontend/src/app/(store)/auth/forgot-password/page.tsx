// File: frontend/src/app/(store)/auth/forgot-password/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ForgotPasswordForm from "@/features/auth/components/auth/ForgotPasswordForm";
import { AuthHeading } from "@/features/auth/components/auth/AuthUI";

export const metadata: Metadata = {
    title: "Recuperar contraseña",
    description: "Recibe un enlace en tu correo para restablecer la contraseña de tu cuenta.",
};

export default function PageForgotPassword() {
    return (
        <>
            <Link href="/auth/login" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary">
                <ArrowLeft className="size-4" /> Volver
            </Link>
            <AuthHeading title="¿Olvidaste tu contraseña?" subtitle="Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva." />
            <ForgotPasswordForm />
        </>
    );
}

"use client";
// File: frontend/src/features/auth/components/auth/GoogleAuthButton.tsx
import { useTransition } from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { googleLoginAction } from "@/features/auth/actions/auth/google-login-action";

interface Props {
    redirectTo: string;
    text?: "signin_with" | "signup_with" | "continue_with";
    onError: (message: string) => void;
}

/** Acceso con Google. Solo se muestra si NEXT_PUBLIC_GOOGLE_CLIENT_ID está configurado. */
export default function GoogleAuthButton({ redirectTo, text = "continue_with", onError }: Props) {
    const [isPending, startTransition] = useTransition();

    if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;

    const handleSuccess = ({ credential }: CredentialResponse) => {
        if (!credential) return onError("No se recibió la credencial de Google.");
        startTransition(async () => {
            const result = await googleLoginAction({ credential, redirectTo });
            if (result?.error) onError(result.error);
        });
    };

    return (
        <div className={isPending ? "pointer-events-none opacity-60" : undefined} aria-busy={isPending}>
            <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => onError("No pudimos conectar con Google. Inténtalo de nuevo.")}
                text={text}
                size="large"
                shape="rectangular"
                theme="outline"
                width="400"
                logo_alignment="center"
            />
        </div>
    );
}

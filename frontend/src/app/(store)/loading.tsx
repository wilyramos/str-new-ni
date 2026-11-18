// File: frontend/app/(store)/loading.tsx
import React from 'react'
import SpinnerLoading from '@/components/ui/spinner-loading'

export default function Loading() {
    return (
        <div
            className="flex min-h-[65vh] w-full flex-col items-center justify-center bg-surface-primary"
            role="status"
            aria-live="polite"
            aria-label="Cargando contenido"
        >
            <SpinnerLoading size="md" />
        </div>
    )
}
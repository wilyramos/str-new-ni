// app/not-found.tsx
import Link from 'next/link';

export default function NotFound() {
    return (
        <>
            <div className="flex flex-col items-center justify-center p-10">
                <h1 className="text-4xl font-bold text-text-secondary">404 - Página no encontrada</h1>
                <p className="text-text-tertiary mt-3 max-w-md">
                    Lo sentimos, no pudimos encontrar la página que estás buscando.
                </p>
                <Link
                    href="/"
                    className="mt-6 inline-block bg-brand-primary text-white px-5 py-2 rounded-md hover:bg-surface-inverse transition-colors"
                >
                    Volver al inicio
                </Link>
            </div>
        </>
    );
}
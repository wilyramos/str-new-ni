// File: frontend/app/admin/layout.tsx
import { verifySession } from '@/auth/dal';
import { AdminSidebar, MobileSidebar } from "@/components/admin/AdminSidebar";
import ToastNotification from "@/components/shared/ToastNotification";
import { redirect } from 'next/navigation';
import Logo from '@/components/shared/Logo';
import ScrollToTop from '@/components/navigation/ScrollToTop';
import { ConfirmDialogProvider } from "@/components/admin/ui/modal/useConfirm";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user } = await verifySession();
    if (user.rol !== 'administrador') redirect("/profile");

    return (
        <ConfirmDialogProvider>
            <ScrollToTop />

            {/* MOBILE TOPBAR */}
            <div className="md:hidden fixed top-0 inset-x-0 z-40 h-14 bg-surface-primary border-b border-border-primary flex items-center px-3 gap-3">
                <MobileSidebar user={user} />
                <div className="flex-1 flex justify-center">
                    <Logo />
                </div>
            </div>

            {/* Un único árbol para todos los tamaños: el contenido se renderiza una sola vez */}
            <div className="flex h-screen overflow-hidden">
                <div className="hidden md:block shrink-0">
                    <AdminSidebar user={user} />
                </div>
                <main className="flex-1 min-w-0 overflow-y-auto pt-14 md:pt-0">{children}</main>
            </div>

            <ToastNotification />
        </ConfirmDialogProvider>
    );
}
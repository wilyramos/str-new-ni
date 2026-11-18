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
            <div className="md:hidden fixed top-0 inset-x-0 z-40 bg-surface-primary border-b border-border-primary flex items-center px-3 gap-3">
                <MobileSidebar user={user} />
                <div className="flex-1 flex justify-center">
                    <Logo />
                </div>
            </div>

            {/* DESKTOP LAYOUT */}
            <div className="hidden md:flex h-screen overflow-hidden">
                <div className="shrink-0">
                    <AdminSidebar user={user} />
                </div>
                <main className="flex-1 overflow-y-auto">{children}</main>
            </div>

            {/* MOBILE CONTENT */}
            <div className="md:hidden">
                {children}
            </div>

            <ToastNotification />
        </ConfirmDialogProvider>
    );
}
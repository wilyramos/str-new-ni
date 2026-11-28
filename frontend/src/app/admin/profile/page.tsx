//File: frontend/app/admin/profile/page.tsx

import { getCurrentUser } from "@/auth/currentUser";
import ProfileForm from "@/features/user/components/profile/ProfileForm";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import AdminProfileTabs from "@/components/admin/profile/AdminProfileTabs";

export default async function AdminProfilePage() {
    const user = await getCurrentUser();

    if (!user) {
        return (
            <AdminPageWrapper title="Mi perfil" showBackButton={false} contentWidth="md">
                <p className="text-status-error">No se ha encontrado el usuario.</p>
            </AdminPageWrapper>
        );
    }

    return (
        <AdminPageWrapper
            title="Mi perfil"
            description={`Sesión iniciada como ${user.nombre}.`}
            showBackButton={false}
            contentWidth="md"
        >
            <div className="space-y-6">
                <AdminProfileTabs />
                <ProfileForm user={user} />
            </div>
        </AdminPageWrapper>
    );
}

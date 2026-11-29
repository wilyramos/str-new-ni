// File: frontend/app/(shop)/profile/orders/page.tsx
import { Package } from "lucide-react";
import EmptyState from "@/components/shared/EmptyState";
import { verifySession } from "@/auth/dal";
import { orderService } from "@/features/order/services/order-v3.service";
import { OrderListCard } from "@/features/user/components/profile-v3/OrderListCard";
import type { OrderResponse } from "@/features/order/schemas/order-v3.schema"; // Importar el tipo

export const metadata = {
    title: "Mis Órdenes | Mi Perfil",
};

export default async function ProfileOrdersPage() {
    const session = await verifySession();

    // Declarar el tipo explícitamente evita que TS lo infiera como `never[]`
    let result: { data: OrderResponse[]; total: number } = { data: [], total: 0 };
    
    try {
        result = await orderService.getMyOrders(session.token);
    } catch (error) {
        console.error("Error cargando órdenes:", error);
    }

    const orders = result.data;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                    Historial de Órdenes
                </h1>
                <p className="text-sm text-text-tertiary mt-1">
                    Revisa el estado de tus compras y verifica tus detalles de envío.
                </p>
            </div>

            {orders.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="Aún no tienes órdenes"
                    description="Cuando realices tu primera compra, aparecerá aquí todo el seguimiento."
                    action={{ label: "Empezar a comprar", href: "/catalogo" }}
                />
            ) : (
                <div className="flex flex-col gap-4">
                    {orders.map((order) => (
                        <OrderListCard key={order._id} order={order} />
                    ))}
                </div>
            )}
        </div>
    );
}
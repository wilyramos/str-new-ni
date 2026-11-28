//File: frontend/components/ui/OrderStatusBadge.tsx

import { FaClock, FaCheck, FaTimes, FaTruck } from "react-icons/fa";
import { MdLocalShipping } from "react-icons/md";
import clsx from "clsx";

interface Props {
    status: string;
}

export default function OrderStatusBadge({ status }: Props) {
    const getStatusStyle = () => {
        switch (status) {
            case "awaiting_payment":
                return {
                    color: "text-status-warning-text",
                    bg: "bg-status-warning-light",
                    icon: <FaClock className="w-3 h-3" />,
                    label: "Pendiente de pago",
                };
            case "processing":
                return {
                    color: "text-status-info",
                    bg: "bg-status-info-light",
                    icon: <FaTruck className="w-3 h-3" />,
                    label: "Procesando",
                };
            case "shipped":
                return {
                    color: "text-status-info",
                    bg: "bg-status-info-light",
                    icon: <MdLocalShipping className="w-3 h-3" />,
                    label: "Enviado",
                };
            case "delivered":
                return {
                    color: "text-status-success-text",
                    bg: "bg-status-success-light",
                    icon: <FaCheck className="w-3 h-3" />,
                    label: "Entregado",
                };
            case "canceled":
                return {
                    color: "text-status-error",
                    bg: "bg-status-error-light",
                    icon: <FaTimes className="w-3 h-3" />,
                    label: "Cancelado",
                };
            case "paid_but_out_of_stock":
                return {
                    color: "text-status-warning-text",
                    bg: "bg-status-warning-light",
                    icon: <FaClock className="w-3 h-3" />,
                    label: "Sin stock",
                };
            default:
                return {
                    color: "text-text-tertiary",
                    bg: "bg-brand-secondary-light",
                    icon: <FaClock className="w-3 h-3" />,
                    label: "Desconocido",
                };
        }
    };

    const { color, bg, icon, label } = getStatusStyle();

    return (
        <span
            className={clsx(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                color,
                bg
            )}
        >
            {icon}
            <div className="hidden md:block">
            {label}

            </div>
        </span>
    );
}

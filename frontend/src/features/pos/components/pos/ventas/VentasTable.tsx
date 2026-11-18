import { Sale } from "@/features/sale/schemas/sale.schema";
import { formatDate } from "@/lib/utils";
import ActionsButtonsVentas from "@/features/pos/components/pos/ventas/ActionsButtonsVentas";

export default function VentasTable({ ventas }: { ventas: Sale[] }) {
    const employeeName = (venta: Sale) => {
        if (!venta.employee || typeof venta.employee !== "object") {
            return "No asignado";
        }
        return venta.employee.nombre || "No asignado";
    };

    return (
        <div className="overflow-hidden ">
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 border-b bg-brand-secondary-light">
                <h2 className="text-sm font-semibold text-text-secondary">Ventas</h2>
                <span className="text-xs text-text-tertiary">
                    {ventas.length} registradas
                </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="text-xs font-medium text-text-tertiary uppercase tracking-wide bg-brand-secondary-light">
                        <tr>
                            <th className="px-4 py-3 text-left">N° Comprobante</th>
                            <th className="px-4 py-3 text-left">Cliente</th>
                            <th className="px-4 py-3 text-left">Vendedor</th>
                            <th className="px-4 py-3 text-left">Fecha</th>
                            <th className="px-4 py-3 text-left">Estado de venta</th>
                            <th className="px-4 py-3 text-right">Productos</th>
                            <th className="px-4 py-3 text-right">Total</th>
                            <th className="px-4 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border-secondary text-text-secondary">
                        {ventas.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="text-center py-10 text-text-tertiary text-sm"
                                >
                                    No se encontraron ventas
                                </td>
                            </tr>
                        ) : (
                            ventas.map((venta) => (
                                <tr
                                    key={venta._id}
                                    className="hover:bg-brand-secondary-light transition-colors"
                                >
                                    {/* N° Comprobante */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {venta.receiptNumber || "N/A"}
                                    </td>

                                    {/* Cliente */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {venta.customerSnapshot?.numeroDocumento || "N/A"}
                                    </td>

                                    {/* Vendedor */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {employeeName(venta)}
                                    </td>

                                    {/* Fecha */}
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        {venta.createdAt ? (
                                            <span className="text-text-secondary">
                                                {formatDate(venta.createdAt)}
                                            </span>
                                        ) : (
                                            "—"
                                        )}
                                    </td>

                                    {/* Estado de venta */}
                                    <td className="px-4 py-3">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-semibold ${venta.status === "COMPLETED"
                                                    ? "bg-status-success-light text-status-success-text"
                                                    : "bg-status-warning-light text-status-warning-text"
                                                }`}
                                        >
                                            {venta.status}
                                        </span>
                                    </td>

                                    {/* Productos */}
                                    <td className="px-4 py-3 text-right">
                                        {venta.items.length}
                                    </td>

                                    {/* Total */}
                                    <td className="px-4 py-3 font-semibold text-text-primary text-right">
                                        S/ {venta.totalPrice.toFixed(2)}
                                    </td>

                                    {/* Acciones */}
                                    <td className="px-4 py-3 text-right">
                                        <ActionsButtonsVentas venta={venta} />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>

                </table>
            </div>
        </div>
    );
}

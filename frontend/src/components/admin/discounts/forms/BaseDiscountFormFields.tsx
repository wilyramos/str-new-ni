"use client";

import { AdminCard } from "@/components/admin/layout/admin-card";
import { AdminField } from "@/components/admin/ui/form/AdminField";
import { AdminInput } from "@/components/admin/ui/form/AdminInput";
import { type ActionState } from "@/features/discount/actions/discount-actions";
import { type DiscountAppliesVia } from "@/features/discount/schemas/discount.schema";

interface BaseDiscountFormFieldsProps {
    appliesVia: DiscountAppliesVia;
    state: ActionState<null>;
    code?: string;
    onCodeChange?: (val: string) => void;
}

export default function BaseDiscountFormFields({
    appliesVia,
    state,
    code = "",
    onCodeChange,
}: BaseDiscountFormFieldsProps) {
    const isAutomatic = appliesVia === "AUTOMATIC";
    const err = (key: string) => state?.errors?.[key]?.[0];

    return (
        <div className="space-y-4">
            <AdminCard title="Información general">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <AdminField label="Código del cupón" htmlFor="code" required={!isAutomatic} error={err("code")}>
                        {!isAutomatic ? (
                            <AdminInput
                                id="code"
                                name="code"
                                value={code}
                                onChange={(e) => onCodeChange?.(e.target.value.toUpperCase())}
                                placeholder="Ej. LLEVA3PAGA2"
                                maxLength={20}
                                className="font-mono uppercase"
                            />
                        ) : (
                            <AdminInput id="code" value="Aplica automáticamente (sin código)" disabled />
                        )}
                    </AdminField>

                    <AdminField label="Descripción interna" htmlFor="description" required error={err("description")}>
                        <AdminInput
                            id="description"
                            name="description"
                            defaultValue=""
                            placeholder="Notas administrativas sobre la campaña"
                            required
                        />
                    </AdminField>
                </div>
            </AdminCard>

            <AdminCard title="Restricciones y fechas">
                <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <AdminField label="Monto mínimo de compra (S/)" htmlFor="minPurchaseAmount" error={err("minPurchaseAmount")}>
                            <AdminInput
                                id="minPurchaseAmount"
                                type="number"
                                name="minPurchaseAmount"
                                min="0"
                                step="0.01"
                                defaultValue={0}
                            />
                        </AdminField>

                        <AdminField label="Límite de usos totales (global)" htmlFor="usageLimitTotal" error={err("usageLimitTotal")}>
                            <AdminInput
                                id="usageLimitTotal"
                                type="number"
                                name="usageLimitTotal"
                                min="1"
                                defaultValue=""
                                placeholder="Ilimitado"
                            />
                        </AdminField>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <AdminField label="Usos por cliente" htmlFor="usageLimitPerCustomer" required error={err("usageLimitPerCustomer")}>
                            <AdminInput
                                id="usageLimitPerCustomer"
                                type="number"
                                name="usageLimitPerCustomer"
                                min="1"
                                defaultValue={1}
                                required
                            />
                        </AdminField>

                        <AdminField label="Fecha de inicio" htmlFor="startDate" required error={err("startDate")}>
                            <AdminInput
                                id="startDate"
                                type="date"
                                name="startDate"
                                defaultValue={new Date().toISOString().split("T")[0]}
                                required
                            />
                        </AdminField>

                        <AdminField label="Fecha de expiración" htmlFor="endDate" error={err("endDate")}>
                            <AdminInput id="endDate" type="date" name="endDate" defaultValue="" />
                        </AdminField>
                    </div>
                </div>
            </AdminCard>
        </div>
    );
}

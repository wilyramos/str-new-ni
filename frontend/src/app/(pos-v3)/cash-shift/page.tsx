/* File: frontend/app/(pos-v3)/cash-shift/page.tsx */
import { verifySession } from "@/auth/dal";
import { CashService } from "@/features/cash/services/cash-service";
import { CashOpeningModal } from "@/features/pos/components/pos/CashOpeningModal"; // Importación del Modal
import { CashStats } from "@/features/cash/components/cash-shift/CashStats";
import { MovementLog } from "@/features/cash/components/cash-shift/MovementLog";
import { MovementActions } from "@/features/cash/components/cash-shift/MovementActions";
import { Info } from "lucide-react";
import { CashStoreSync } from "@/features/cash/components/cash-shift/CashStoreSync";

export default async function CashShiftPage() {
    await verifySession();
    const { isOpen, shift } = await CashService.getStatus();

    // Si la caja no está abierta, mostramos el Modal industrial
    if (!isOpen || !shift) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] bg-[var(--color-bg-primary)]">
                <CashOpeningModal />

                {/* Opcional: Un placeholder visual de fondo mientras el modal está abierto */}
                <div className="text-center space-y-4 opacity-20 select-none">
                    <h2 className="text-4xl font-black uppercase italic">Terminal Bloqueada</h2>
                    <p className="text-sm font-bold">Requiere apertura de turno para operar</p>
                </div>
            </div>
        );
    }

    const movements = await CashService.getMovements(shift._id);

    return (
        <div className="p-8 mx-auto space-y-6 max-w-[1600px] bg-[var(--color-text-inverse)] text-[var(--color-text-primary)]">
            <CashStoreSync isOpen={isOpen} shiftId={shift._id} />

            <CashStats
                initial={shift.initialBalance}
                sales={shift.totalSalesCash}
                incomes={shift.totalIncomes}
                expenses={shift.totalExpenses}
                expected={shift.expectedBalance}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <aside className="lg:col-span-4 space-y-6">
                    <section className="p-6 bg-[var(--color-text-inverse)] border border-[var(--color-accent-warm-light)] rounded-sm ">
                        <h3 className="text-[10px] font-black tracking-[0.2em] uppercase text-[var(--color-text-tertiary)] mb-6 border-b border-[var(--color-accent-warm-light)] pb-3">
                            Ajustes de Efectivo
                        </h3>
                        <MovementActions shiftId={shift._id} />
                    </section>

                    <section className="p-5 bg-[var(--color-accent-warm)] rounded-sm flex gap-4">
                        <Info className="text-[var(--color-text-inverse)] shrink-0" size={18} />
                        <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase text-[var(--color-text-inverse)]">
                                Auditoría de Caja
                            </p>
                            <p className="text-[11px] text-[var(--color-text-inverse)] leading-relaxed">
                                El saldo esperado refleja solo <strong className="font-bold">efectivo físico</strong>.
                                Los métodos digitales se concilian en el arqueo final.
                            </p>
                        </div>
                    </section>
                </aside>

                <main className="lg:col-span-8">
                    <div className="bg-[var(--color-text-inverse)] border border-[var(--color-accent-warm-light)] rounded-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-[var(--color-accent-warm-light)] bg-[var(--color-accent-warm-light)]">
                            <h3 className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-secondary)]">
                                Registro de Movimientos
                            </h3>
                        </div>
                        <div className="p-0">
                            <MovementLog movements={movements} />
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
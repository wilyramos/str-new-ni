import VentasFilters from '@/features/pos/components/pos/ventas/VentasFilters';
import { getSales } from '@/features/sale/services/sales';
import VentasTable from '@/features/pos/components/pos/ventas/VentasTable';
import Pagination from '@/components/ui/pagination';


type PageVentasProps = {
    searchParams: Promise<{
        search?: string;
        fechaInicio?: string;
        fechaFin?: string;
        page?: number;
        limit?: number;
    }>;
};


export default async function PageVentas({ searchParams }: PageVentasProps) {

    const params = await searchParams;

    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 10;

    const data = await getSales({
        search: params.search,
        fechaInicio: params.fechaInicio,
        fechaFin: params.fechaFin,
        page,
        limit
    });
    // Get sales data from the backend


    if (!data) {
        return (
            <div className="p-6 text-center">
                <h1 className="text-lg text-text-tertiary">No hay ventas disponibles</h1>
            </div>
        );
    }

    return (
        <section className=" space-y-4">

            <div className='sticky top-0 z-10 '>
                <VentasFilters />
            </div>

            <div className='overflow-y-auto'>

                <VentasTable
                    ventas={data?.sales || []}
                />

                <Pagination
                    currentPage={data.currentPage}
                    totalPages={data.totalPages}
                    limit={limit}
                    pathname="/pos/ventas"
                />
                <div>
                    <h3 className="text-lg text-text-secondary mb-4">
                        Suma total: S/ <span className='font-bold'>{data.totalAmount.toFixed(2)}</span>
                    </h3>
                </div>
            </div>
        </section>
    );
}
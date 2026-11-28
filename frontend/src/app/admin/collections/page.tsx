import { collectionService } from "@/features/collection/services/collection-service";
import AdminListPage from "@/components/admin/ui/page/AdminListPage";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CollectionTable } from "@/features/collection/components/admin/collections/CollectionTable";

export default async function AdminCollectionsPage() {
    const collections = await collectionService.getAll();

    return (
        <AdminListPage
            title="Colecciones"
            description="Agrupaciones de productos para la portada, promociones y páginas especiales."
            count={collections.length}
            breadcrumbItems={[{ label: "Catálogo", href: "/admin/products" }]}
            breadcrumbCurrent="Colecciones"
            actions={
                <Button asChild size="sm">
                    <Link href="/admin/collections/new">Nueva colección</Link>
                </Button>
            }
        >
            <CollectionTable initialCollections={collections} />
        </AdminListPage>
    );
}

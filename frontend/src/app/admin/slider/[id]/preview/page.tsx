// File: frontend/src/app/admin/slider/[id]/preview/page.tsx
// Vista previa del banner tal como lo verá el cliente.
import { notFound } from "next/navigation";
import Link from "next/link";
import AdminPageWrapper from "@/components/admin/AdminPageWrapper";
import BannerSlide from "@/components/banner/BannerSlide";
import { SliderService } from "@/features/slider/services/slider-service";
import { Button } from "@/components/ui/button";

interface Props {
    params: Promise<{ id: string }>;
}

export default async function SliderBannerPreviewPage({ params }: Props) {
    const { id } = await params;
    const banner = await SliderService.getById(id);
    if (!banner) notFound();

    return (
        <AdminPageWrapper
            title="Vista previa del banner"
            breadcrumbItems={[
                { label: "Panel", href: "/admin" },
                { label: "Slider", href: "/admin/slider" },
            ]}
            breadcrumbCurrent="Vista previa"
            actions={
                <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/slider/${id}`}>Editar</Link>
                </Button>
            }
        >
            <div className="overflow-hidden rounded-lg border border-border-primary bg-surface-primary">
                <div className="banner-slot relative w-full">
                    <BannerSlide banner={banner} />
                </div>
            </div>
            <p className="mt-3 text-xs text-text-tertiary">
                {banner.destUrl ? `Al hacer clic, el banner lleva a ${banner.destUrl}.` : "Este banner no tiene enlace."}
            </p>
        </AdminPageWrapper>
    );
}

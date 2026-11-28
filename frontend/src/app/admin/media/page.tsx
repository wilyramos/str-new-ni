'use client';

import { useState } from 'react';
import { MediaGrid } from '@/features/media/media/management/MediaGrid';
import { useMediaList } from '@/features/media/media/hooks/useMediaList';
import { useDeleteMedia } from '@/features/media/media/hooks/useDeleteMedia';
import { FOLDER_LABELS } from '@/features/media/media/types/media.constants';
import type { MediaFolder } from '@/features/media/media/types/media.types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AdminPageWrapper from '@/components/admin/AdminPageWrapper';
import { toast } from 'sonner';

export default function AdminMediaPage() {
    const [currentFolder, setCurrentFolder] = useState<MediaFolder>('products');

    const { media, isLoading, isFetchingMore, hasMore, error } = useMediaList({
        folder: currentFolder,
        limit: 24,
        autoFetch: true,
    });

    const { deleteMedia } = useDeleteMedia({
        onSuccess: () => {
            toast.success('Archivo eliminado correctamente de la base de datos y Cloudinary');
        },
        onError: (err) => {
            toast.error(`Error al eliminar el archivo: ${err}`);
        },
    });

    return (
        <AdminPageWrapper
            title="Biblioteca de medios"
            description="Visualiza, organiza y elimina los archivos multimedia del sistema."
            breadcrumbItems={[{ label: "Catálogo", href: "/admin/products" }]}
            breadcrumbCurrent="Medios"
            showBackButton={false}
            actions={
                <div className="flex items-center gap-2">
                    <label htmlFor="folder-select" className="text-xs font-semibold text-text-tertiary">
                        Carpeta
                    </label>
                    <Select value={currentFolder} onValueChange={(val) => setCurrentFolder(val as MediaFolder)}>
                        <SelectTrigger id="folder-select" className="h-9 w-[180px] text-xs font-semibold">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(FOLDER_LABELS).map(([key, label]) => (
                                <SelectItem key={key} value={key} className="text-xs font-medium">
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            }
        >
            <MediaGrid
                media={media}
                isLoading={isLoading}
                isFetchingMore={isFetchingMore}
                hasMore={hasMore}
                error={error}
                selectable={false}
                onDelete={deleteMedia}
                columns={5}
                emptyMessage={`La carpeta "${FOLDER_LABELS[currentFolder]}" está vacía.`}
            />
        </AdminPageWrapper>
    );
}

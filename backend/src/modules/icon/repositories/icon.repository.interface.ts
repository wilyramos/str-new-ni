// File: backend/src/modules/icon/repositories/icon.repository.interface.ts
import { IIcon } from '../../../models/icon.model';

export interface IconData {
    key: string;
    nombre: string;
    mediaId: string;
    iconUrl: string;
    grupo?: string;
    order?: number;
    isActive?: boolean;
}

// Todos los métodos devuelven objetos planos y excluyen los íconos eliminados.
export interface IIconRepository {
    findAll(includeInactive: boolean): Promise<IIcon[]>;
    findById(id: string): Promise<IIcon | null>;
    /** Otro ícono (distinto de `excludeId`) con la misma clave. */
    existsKey(key: string, excludeId?: string): Promise<boolean>;
    create(data: IconData): Promise<IIcon>;
    update(id: string, data: Partial<IconData>): Promise<IIcon | null>;
    softDelete(id: string): Promise<IIcon | null>;
    /** URL pública del archivo en la biblioteca de medios, o null si no existe. */
    findMediaUrl(mediaId: string): Promise<string | null>;
}

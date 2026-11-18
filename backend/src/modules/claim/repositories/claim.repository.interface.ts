// File: backend/src/modules/claim/repositories/claim.repository.interface.ts
import { ClaimPublicStatus, ClaimStatus, IClaim, IClaimConsumer, IClaimDetail } from '../../../models/claim.model';

export interface NewClaim {
    correlativo: string;
    consumer: IClaimConsumer;
    detail: IClaimDetail;
}

export interface ClaimFilters {
    estado?: ClaimStatus;
    search?: string;
}

export interface ClaimResolutionUpdate {
    estado: 'En Proceso' | 'Resuelto';
    respuestaProveedor: string;
    fechaRespuesta?: Date;
}

// Todos los métodos devuelven objetos planos.
export interface IClaimRepository {
    /** Siguiente número de la secuencia anual de reclamos (atómico). */
    nextSequence(year: number): Promise<number>;
    create(data: NewClaim): Promise<IClaim>;
    findPaginated(filters: ClaimFilters, page: number, limit: number): Promise<{ items: IClaim[]; total: number }>;
    findById(id: string): Promise<IClaim | null>;
    findPublicStatus(correlativo: string, numeroDocumento: string): Promise<ClaimPublicStatus | null>;
    updateResolution(id: string, update: ClaimResolutionUpdate): Promise<IClaim | null>;
}

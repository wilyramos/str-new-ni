// File: backend/src/modules/claim/claim.model.ts
// Libro de Reclamaciones (INDECOPI).
import mongoose, { Schema, Types } from 'mongoose';

export const CLAIM_DOCUMENT_TYPES = ['DNI', 'CE', 'RUC'] as const;
export const CLAIM_TYPES = ['Queja', 'Reclamo'] as const;
export const CLAIM_STATUSES = ['Pendiente', 'En Proceso', 'Resuelto'] as const;

export type ClaimDocumentType = (typeof CLAIM_DOCUMENT_TYPES)[number];
export type ClaimType = (typeof CLAIM_TYPES)[number];
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export interface IClaimConsumer {
    nombres: string;
    tipoDocumento: ClaimDocumentType;
    numeroDocumento: string;
    celular: string;
    email: string;
    direccion: string;
    ciudad: string;
    region: string;
}

export interface IClaimDetail {
    tipoReclamo: ClaimType;
    fechaIncidencia: Date;
    detalle: string;
    pedido: string;
}

export interface IClaimAdminResolution {
    estado: ClaimStatus;
    respuestaProveedor?: string;
    fechaRespuesta?: Date;
}

// Tipo plano del dominio (no extiende Document).
export interface IClaim {
    _id: Types.ObjectId;
    correlativo: string;
    consumer: IClaimConsumer;
    detail: IClaimDetail;
    resolution: IClaimAdminResolution;
    createdAt: Date;
    updatedAt: Date;
}

/** Datos que se exponen en la consulta pública de estado. */
export type ClaimPublicStatus = Pick<IClaim, '_id' | 'correlativo' | 'resolution' | 'createdAt' | 'updatedAt'> & {
    consumer: Pick<IClaimConsumer, 'nombres'>;
};

const claimSchema = new Schema<IClaim>(
    {
        correlativo: { type: String, required: true, unique: true, trim: true },
        consumer: {
            nombres: { type: String, required: true, trim: true },
            tipoDocumento: { type: String, required: true, enum: CLAIM_DOCUMENT_TYPES },
            numeroDocumento: { type: String, required: true, trim: true },
            celular: { type: String, required: true, trim: true },
            email: { type: String, required: true, trim: true, lowercase: true },
            direccion: { type: String, required: true, trim: true },
            ciudad: { type: String, required: true, trim: true },
            region: { type: String, required: true, trim: true },
        },
        detail: {
            tipoReclamo: { type: String, required: true, enum: CLAIM_TYPES },
            fechaIncidencia: { type: Date, required: true },
            detalle: { type: String, required: true, trim: true },
            pedido: { type: String, required: true, trim: true },
        },
        resolution: {
            estado: { type: String, enum: CLAIM_STATUSES, default: 'Pendiente' },
            respuestaProveedor: { type: String, trim: true, default: '' },
            fechaRespuesta: { type: Date },
        },
    },
    { timestamps: true }
);

claimSchema.index({ 'consumer.email': 1 });
claimSchema.index({ 'consumer.numeroDocumento': 1 });
claimSchema.index({ 'resolution.estado': 1, createdAt: -1 });

export default mongoose.model<IClaim>('Claim', claimSchema);

// File: backend/src/modules/claim/repositories/claim.repository.ts
import { Counter } from '../../../models/counter.model';
import { escapeRegex } from '../../../utils/regex';
import Claim, { ClaimPublicStatus, IClaim } from '../../../models/claim.model';
import { CLAIM_PREFIX } from '../claim.constants';
import {
    ClaimFilters,
    ClaimResolutionUpdate,
    IClaimRepository,
    NewClaim,
} from './claim.repository.interface';

const DUPLICATE_KEY = 11000;

export class ClaimRepository implements IClaimRepository {
    async nextSequence(year: number): Promise<number> {
        const name = `${CLAIM_PREFIX}-${year}`;

        // La primera vez en el año, el contador arranca desde el último correlativo ya registrado,
        // para no repetir números de reclamos creados antes de existir el contador.
        if (!(await Counter.exists({ name }))) {
            const start = await this.findLastSequence(year);
            try {
                await Counter.updateOne({ name }, { $setOnInsert: { seq: start } }, { upsert: true });
            } catch (error) {
                // Otra petición creó el contador al mismo tiempo: se usa el suyo.
                if ((error as { code?: number }).code !== DUPLICATE_KEY) throw error;
            }
        }

        const counter = await Counter.findOneAndUpdate({ name }, { $inc: { seq: 1 } }, { new: true }).lean();
        return counter!.seq;
    }

    async create(data: NewClaim): Promise<IClaim> {
        const claim = await Claim.create({
            ...data,
            resolution: { estado: 'Pendiente', respuestaProveedor: '' },
        });
        return claim.toObject<IClaim>();
    }

    async findPaginated(
        { estado, search }: ClaimFilters,
        page: number,
        limit: number
    ): Promise<{ items: IClaim[]; total: number }> {
        const query: Record<string, unknown> = {};
        if (estado) query['resolution.estado'] = estado;

        if (search) {
            const pattern = { $regex: escapeRegex(search), $options: 'i' };
            query.$or = [
                { correlativo: pattern },
                { 'consumer.nombres': pattern },
                { 'consumer.numeroDocumento': pattern },
                { 'consumer.email': pattern },
            ];
        }

        const [items, total] = await Promise.all([
            Claim.find(query)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean<IClaim[]>(),
            Claim.countDocuments(query),
        ]);

        return { items, total };
    }

    async findById(id: string): Promise<IClaim | null> {
        return await Claim.findById(id).lean<IClaim>();
    }

    async findPublicStatus(correlativo: string, numeroDocumento: string): Promise<ClaimPublicStatus | null> {
        return await Claim.findOne({ correlativo, 'consumer.numeroDocumento': numeroDocumento })
            .select('correlativo consumer.nombres resolution createdAt updatedAt')
            .lean<ClaimPublicStatus>();
    }

    async updateResolution(id: string, update: ClaimResolutionUpdate): Promise<IClaim | null> {
        const set: Record<string, unknown> = {
            'resolution.estado': update.estado,
            'resolution.respuestaProveedor': update.respuestaProveedor,
        };
        if (update.fechaRespuesta) set['resolution.fechaRespuesta'] = update.fechaRespuesta;

        return await Claim.findByIdAndUpdate(id, { $set: set }, { new: true, runValidators: true }).lean<IClaim>();
    }

    /** Mayor número de secuencia registrado en el año, a partir de los correlativos existentes. */
    private async findLastSequence(year: number): Promise<number> {
        const [last] = await Claim.aggregate<{ seq: number }>([
            { $match: { correlativo: { $regex: `^${CLAIM_PREFIX}-${year}-\\d+$` } } },
            { $project: { seq: { $toInt: { $arrayElemAt: [{ $split: ['$correlativo', '-'] }, 2] } } } },
            { $sort: { seq: -1 } },
            { $limit: 1 },
        ]);
        return last?.seq ?? 0;
    }
}

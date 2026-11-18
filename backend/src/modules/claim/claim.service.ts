// File: backend/src/modules/claim/claim.service.ts
// Libro de Reclamaciones: registro público, consulta de estado y gestión interna.

import { AppError } from '../../utils/app-error';
import { formatClaimCorrelative } from './claim.constants';
import { CreateClaimDto, GetClaimsQuery, ResolveClaimDto } from './claim.schema';
import { IClaimRepository } from './repositories/claim.repository.interface';

export class ClaimService {
    constructor(
        private readonly claimRepository: IClaimRepository,
        private readonly now: () => Date = () => new Date()
    ) { }

    /** Registra un reclamo con correlativo anual REC-<año>-<secuencia>. */
    async create({ consumer, detail }: CreateClaimDto) {
        const year = this.now().getFullYear();
        const sequence = await this.claimRepository.nextSequence(year);

        return await this.claimRepository.create({
            correlativo: formatClaimCorrelative(year, sequence),
            consumer,
            detail,
        });
    }

    async getAll({ estado, search, page, limit }: GetClaimsQuery) {
        const { items, total } = await this.claimRepository.findPaginated({ estado, search }, page, limit);
        return { items, total, page, limit };
    }

    /** Consulta pública: exige correlativo y documento para no exponer reclamos ajenos. */
    async getPublicStatus(correlativo: string, numeroDocumento: string) {
        const claim = await this.claimRepository.findPublicStatus(correlativo, numeroDocumento);
        if (!claim) {
            throw new AppError('No se encontró ningún reclamo que coincida con las credenciales provistas.', 404);
        }
        return claim;
    }

    async getById(id: string) {
        const claim = await this.claimRepository.findById(id);
        if (!claim) throw new AppError('El reclamo solicitado no existe.', 404);
        return claim;
    }

    async resolve(id: string, { estado, respuestaProveedor }: ResolveClaimDto) {
        const claim = await this.claimRepository.updateResolution(id, {
            estado,
            respuestaProveedor,
            ...(estado === 'Resuelto' ? { fechaRespuesta: this.now() } : {}),
        });
        if (!claim) throw new AppError('No se pudo encontrar el reclamo para actualizar.', 404);
        return claim;
    }
}

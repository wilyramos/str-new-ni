// File: backend/src/modules/claim/claim.service.test.ts
import { beforeEach, describe, expect, it } from 'vitest';
import { Types } from 'mongoose';
import { AppError } from '../../utils/app-error';
import { IClaim } from '../../models/claim.model';
import { CreateClaimSchema } from './claim.schema';
import { ClaimService } from './claim.service';
import {
    ClaimResolutionUpdate,
    IClaimRepository,
    NewClaim,
} from './repositories/claim.repository.interface';

class InMemoryClaimRepository implements IClaimRepository {
    claims: IClaim[] = [];
    sequences = new Map<number, number>();

    async nextSequence(year: number) {
        const next = (this.sequences.get(year) ?? 0) + 1;
        this.sequences.set(year, next);
        return next;
    }

    async create(data: NewClaim) {
        const claim: IClaim = {
            ...data,
            _id: new Types.ObjectId(),
            resolution: { estado: 'Pendiente', respuestaProveedor: '' },
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.claims.push(claim);
        return claim;
    }

    async findPaginated() {
        return { items: this.claims, total: this.claims.length };
    }

    async findById(id: string) {
        return this.claims.find((c) => String(c._id) === id) ?? null;
    }

    async findPublicStatus(correlativo: string, numeroDocumento: string) {
        const claim = this.claims.find(
            (c) => c.correlativo === correlativo && c.consumer.numeroDocumento === numeroDocumento
        );
        return claim ? { ...claim, consumer: { nombres: claim.consumer.nombres } } : null;
    }

    async updateResolution(id: string, update: ClaimResolutionUpdate) {
        const claim = await this.findById(id);
        if (!claim) return null;
        claim.resolution = { ...claim.resolution, ...update };
        return claim;
    }
}

const validBody = () => ({
    consumer: {
        nombres: 'Ana Torres',
        tipoDocumento: 'DNI',
        numeroDocumento: '12345678',
        celular: '987654321',
        email: 'ANA@Correo.pe',
        direccion: 'Av. Siempre Viva 123',
        ciudad: 'Lima',
        region: 'Lima',
    },
    detail: {
        tipoReclamo: 'Reclamo',
        fechaIncidencia: '2026-01-10',
        detalle: 'El producto llegó con la pantalla rota.',
        pedido: 'Cambio del equipo',
    },
});

const parseBody = (body: unknown) => CreateClaimSchema.parse({ body }).body;

describe('ClaimService', () => {
    const fixedNow = new Date(2026, 5, 1, 10, 0, 0);
    let repository: InMemoryClaimRepository;
    let service: ClaimService;

    beforeEach(() => {
        repository = new InMemoryClaimRepository();
        service = new ClaimService(repository, () => fixedNow);
    });

    describe('create', () => {
        it('asigna correlativos anuales consecutivos con 5 dígitos', async () => {
            const first = await service.create(parseBody(validBody()));
            const second = await service.create(parseBody(validBody()));

            expect(first.correlativo).toBe('REC-2026-00001');
            expect(second.correlativo).toBe('REC-2026-00002');
            expect(first.resolution.estado).toBe('Pendiente');
        });
    });

    describe('getPublicStatus', () => {
        it('requiere que coincidan correlativo y documento', async () => {
            const claim = await service.create(parseBody(validBody()));

            const status = await service.getPublicStatus(claim.correlativo, '12345678');
            expect(status.consumer).toEqual({ nombres: 'Ana Torres' });

            const error = await service.getPublicStatus(claim.correlativo, '87654321').catch((e) => e);
            expect(error).toBeInstanceOf(AppError);
            expect(error.statusCode).toBe(404);
        });
    });

    describe('resolve', () => {
        it('al resolver registra la fecha de respuesta', async () => {
            const { _id } = await service.create(parseBody(validBody()));

            const resolved = await service.resolve(String(_id), {
                estado: 'Resuelto',
                respuestaProveedor: 'Se coordinó el cambio del equipo con el cliente.',
            });

            expect(resolved.resolution).toMatchObject({ estado: 'Resuelto', fechaRespuesta: fixedNow });
        });

        it('pasar a "En Proceso" no registra fecha de respuesta', async () => {
            const { _id } = await service.create(parseBody(validBody()));

            const updated = await service.resolve(String(_id), {
                estado: 'En Proceso',
                respuestaProveedor: 'Estamos revisando el caso con el proveedor.',
            });

            expect(updated.resolution.fechaRespuesta).toBeUndefined();
        });

        it('rechaza un reclamo inexistente (404)', async () => {
            const error = await service
                .resolve(new Types.ObjectId().toString(), { estado: 'Resuelto', respuestaProveedor: 'x'.repeat(20) })
                .catch((e) => e);
            expect(error.statusCode).toBe(404);
        });
    });
});

describe('CreateClaimSchema', () => {
    const withConsumer = (consumer: object) => {
        const body = validBody();
        return { ...body, consumer: { ...body.consumer, ...consumer } };
    };

    it('acepta un reclamo válido y normaliza el correo', () => {
        expect(parseBody(validBody()).consumer.email).toBe('ana@correo.pe');
    });

    it.each([
        ['DNI con 7 dígitos', { tipoDocumento: 'DNI', numeroDocumento: '1234567' }],
        ['RUC con prefijo inválido', { tipoDocumento: 'RUC', numeroDocumento: '30123456789' }],
        ['CE demasiado corto', { tipoDocumento: 'CE', numeroDocumento: 'AB12' }],
        ['celular que no empieza con 9', { celular: '887654321' }],
        ['correo inválido', { email: 'no-es-correo' }],
    ])('rechaza %s', (_name, consumer) => {
        expect(CreateClaimSchema.safeParse({ body: withConsumer(consumer) }).success).toBe(false);
    });

    it('acepta RUC y CE válidos', () => {
        expect(CreateClaimSchema.safeParse({ body: withConsumer({ tipoDocumento: 'RUC', numeroDocumento: '20123456789' }) }).success).toBe(true);
        expect(CreateClaimSchema.safeParse({ body: withConsumer({ tipoDocumento: 'CE', numeroDocumento: 'AB1234567' }) }).success).toBe(true);
    });

    it('rechaza una fecha de incidencia futura', () => {
        const body = validBody();
        body.detail.fechaIncidencia = '2999-01-01';
        expect(CreateClaimSchema.safeParse({ body }).success).toBe(false);
    });

    it('rechaza un detalle demasiado corto', () => {
        const body = validBody();
        body.detail.detalle = 'corto';
        expect(CreateClaimSchema.safeParse({ body }).success).toBe(false);
    });
});

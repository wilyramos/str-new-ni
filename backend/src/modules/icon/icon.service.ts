// File: backend/src/modules/icon/icon.service.ts
import { AppError } from '../../utils/app-error';
import { CreateIconDto, UpdateIconDto } from './icon.schema';
import { IconData, IIconRepository } from './repositories/icon.repository.interface';

export class IconService {
    constructor(private readonly iconRepository: IIconRepository) { }

    async list(includeInactive: boolean) {
        return await this.iconRepository.findAll(includeInactive);
    }

    async getById(id: string) {
        const icon = await this.iconRepository.findById(id);
        if (!icon) throw new AppError('Ícono no encontrado', 404);
        return icon;
    }

    async create(data: CreateIconDto) {
        await this.ensureKeyAvailable(data.key);
        const iconUrl = await this.resolveMediaUrl(data.mediaId);

        return await this.iconRepository.create({ ...data, iconUrl });
    }

    async update(id: string, data: UpdateIconDto) {
        await this.getById(id);

        const changes: Partial<IconData> = { ...data };
        if (data.key) await this.ensureKeyAvailable(data.key, id);
        // Al cambiar el archivo se actualiza también la URL copiada.
        if (data.mediaId) changes.iconUrl = await this.resolveMediaUrl(data.mediaId);

        const updated = await this.iconRepository.update(id, changes);
        if (!updated) throw new AppError('Ícono no encontrado o eliminado', 404);
        return updated;
    }

    async delete(id: string) {
        const deleted = await this.iconRepository.softDelete(id);
        if (!deleted) throw new AppError('Ícono no encontrado o ya eliminado', 404);
    }

    private async ensureKeyAvailable(key: string, excludeId?: string) {
        if (await this.iconRepository.existsKey(key, excludeId)) {
            throw new AppError(`La clave de ícono '${key}' ya está en uso`, 409);
        }
    }

    private async resolveMediaUrl(mediaId: string) {
        const url = await this.iconRepository.findMediaUrl(mediaId);
        if (!url) throw new AppError('El recurso multimedia (Media) proporcionado no existe', 404);
        return url;
    }
}

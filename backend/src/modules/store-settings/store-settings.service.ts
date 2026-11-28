// File: backend/src/modules/store-settings/store-settings.service.ts
// Configuración global de la tienda: siempre devuelve una configuración completa
// (lo guardado + valores por defecto para lo que falte).

import { IStoreSettingsData } from '../../models/store-settings.model';
import { STORE_SETTINGS_DEFAULTS, mergeWithDefaults } from './store-settings.defaults';
import { UpdateStoreSettingsDto } from './store-settings.schema';
import { IStoreSettingsRepository, StoreSettingsPatch } from './repositories/store-settings.repository.interface';

export interface StoreSettingsView extends IStoreSettingsData {
    updatedAt: Date | null;
}

/** Aplana objetos anidados a rutas punteadas para $set; los arrays se guardan completos. */
export function flattenPatch(value: Record<string, unknown>, prefix = ''): StoreSettingsPatch {
    const out: StoreSettingsPatch = {};
    for (const [key, v] of Object.entries(value)) {
        if (v === undefined) continue;
        const path = prefix ? `${prefix}.${key}` : key;
        if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
            Object.assign(out, flattenPatch(v as Record<string, unknown>, path));
        } else {
            out[path] = v;
        }
    }
    return out;
}

export class StoreSettingsService {
    constructor(private readonly repository: IStoreSettingsRepository) { }

    async get(): Promise<StoreSettingsView> {
        const stored = await this.repository.find();
        return this.toView(stored);
    }

    async update(data: UpdateStoreSettingsDto): Promise<StoreSettingsView> {
        const patch = flattenPatch(data as Record<string, unknown>);
        if (Object.keys(patch).length === 0) return this.get();
        const saved = await this.repository.upsert(patch);
        return this.toView(saved);
    }

    private toView(stored: (Partial<IStoreSettingsData> & { updatedAt?: Date }) | null): StoreSettingsView {
        const merged = mergeWithDefaults(STORE_SETTINGS_DEFAULTS, stored ?? {});
        return {
            identity: merged.identity,
            contact: merged.contact,
            social: merged.social,
            theme: merged.theme,
            seo: merged.seo,
            features: merged.features,
            content: merged.content,
            updatedAt: stored?.updatedAt ?? null,
        };
    }
}

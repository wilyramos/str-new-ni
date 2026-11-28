// File: backend/src/modules/store-settings/repositories/store-settings.repository.interface.ts
import { IStoreSettings } from '../../../models/store-settings.model';

/** Cambios aplanados con rutas punteadas: { 'contact.email': 'x@y.pe', 'theme.brandAccent': '#000' }. */
export type StoreSettingsPatch = Record<string, unknown>;

// Todos los métodos devuelven objetos planos.
export interface IStoreSettingsRepository {
    /** El documento único de configuración, o null si aún no se ha guardado nunca. */
    find(): Promise<IStoreSettings | null>;
    /** Aplica los cambios creando el documento si no existe. */
    upsert(patch: StoreSettingsPatch): Promise<IStoreSettings>;
}

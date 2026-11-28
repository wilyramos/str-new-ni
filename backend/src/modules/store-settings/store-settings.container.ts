// File: backend/src/modules/store-settings/store-settings.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { StoreSettingsController } from './store-settings.controller';
import { StoreSettingsService } from './store-settings.service';
import { StoreSettingsRepository } from './repositories/store-settings.repository';

const repository = new StoreSettingsRepository();

export const storeSettingsService = new StoreSettingsService(repository);
export const storeSettingsController = new StoreSettingsController(storeSettingsService);

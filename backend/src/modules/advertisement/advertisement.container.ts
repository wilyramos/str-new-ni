// File: backend/src/modules/advertisement/advertisement.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { AdvertisementController } from './advertisement.controller';
import { AdvertisementService } from './advertisement.service';
import { AdvertisementRepository } from './repositories/advertisement.repository';

const adRepository = new AdvertisementRepository();

export const advertisementService = new AdvertisementService(adRepository);
export const advertisementController = new AdvertisementController(advertisementService);

// File: backend/src/modules/purchase/purchase.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { PurchaseController } from './purchase.controller';
import { PurchaseService } from './purchase.service';
import { PurchaseRepository } from './repositories/purchase.repository';

const purchaseRepository = new PurchaseRepository();

export const purchaseService = new PurchaseService(purchaseRepository);
export const purchaseController = new PurchaseController(purchaseService);

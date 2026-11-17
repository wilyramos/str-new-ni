// File: backend/src/modules/inventory/inventory.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { InventoryRepository } from './repositories/inventory.repository';

const inventoryRepository = new InventoryRepository();

export const inventoryService = new InventoryService(inventoryRepository);
export const inventoryController = new InventoryController(inventoryService);

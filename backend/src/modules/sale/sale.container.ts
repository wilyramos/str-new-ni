// File: backend/src/modules/sale/sale.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { SaleController } from './sale.controller';
import { SaleService } from './sale.service';
import { SaleRepository } from './repositories/sale.repository';

const saleRepository = new SaleRepository();

export const saleService = new SaleService(saleRepository);
export const saleController = new SaleController(saleService);

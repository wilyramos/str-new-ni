// File: backend/src/modules/cash/cash.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { CashController } from './cash.controller';
import { CashService } from './cash.service';
import { CashRepository } from './repositories/cash.repository';

const cashRepository = new CashRepository();

export const cashService = new CashService(cashRepository);
export const cashController = new CashController(cashService);

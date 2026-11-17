// File: backend/src/modules/claim/claim.container.ts
// Composición del módulo: único lugar donde se crean y conectan sus dependencias.

import { ClaimController } from './claim.controller';
import { ClaimService } from './claim.service';
import { ClaimRepository } from './repositories/claim.repository';

const claimRepository = new ClaimRepository();

export const claimService = new ClaimService(claimRepository);
export const claimController = new ClaimController(claimService);

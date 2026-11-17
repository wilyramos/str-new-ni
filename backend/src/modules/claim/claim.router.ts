// File: backend/src/modules/claim/claim.router.ts
import { Router } from 'express';
import { authorizeAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { claimController } from './claim.container';
import {
    ClaimIdParamSchema,
    CreateClaimSchema,
    GetClaimsSchema,
    ResolveClaimSchema,
    TrackClaimSchema,
} from './claim.schema';

const router = Router();

// ── Públicas ──────────────────────────────────────────────────────────
router.post('/', validateRequest(CreateClaimSchema), claimController.create);
router.get('/track', validateRequest(TrackClaimSchema), claimController.track);

// ── Gestión interna ───────────────────────────────────────────────────
router.use(authorizeAdminOrVendedor);

router.get('/', validateRequest(GetClaimsSchema), claimController.getAll);
router.get('/:id', validateRequest(ClaimIdParamSchema), claimController.getById);
router.patch('/:id', validateRequest(ResolveClaimSchema), claimController.resolve);

export default router;

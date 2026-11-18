// File: backend/src/modules/auth/auth.router.ts
import { Router } from 'express';
import { authController } from './auth.controller';
import { authenticate, isAdminOrVendedor } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import {
    LoginSchema,
    RegisterSchema,
    GoogleLoginSchema,
    ForgotPasswordSchema,
    ResetPasswordSchema,
    ValidateResetTokenSchema,
    CreateUserSchema,
    UpdatePasswordSchema
} from './auth.schema';
import {
    loginRateLimiter,
    passwordResetRateLimiter
} from '../../middleware/rate-limit.middleware';

const router = Router();

// ============================================================================
// ── RUTAS PÚBLICAS
// ============================================================================
router.post('/login', loginRateLimiter, validateRequest(LoginSchema), authController.login);
router.post('/register', validateRequest(RegisterSchema), authController.register);
router.post('/google', validateRequest(GoogleLoginSchema), authController.loginWithGoogle);
router.post(
    '/forgot-password',
    passwordResetRateLimiter,
    validateRequest(ForgotPasswordSchema),
    authController.forgotPassword
);
router.post(
    '/reset-password/:token',
    validateRequest(ResetPasswordSchema),
    authController.resetPassword
);
router.get(
    '/validate-token/:token',
    validateRequest(ValidateResetTokenSchema),
    authController.validateResetToken
);

// ============================================================================
// ── RUTAS PROTEGIDAS
// ============================================================================
router.use(authenticate);

router.put(
    '/update-password',
    validateRequest(UpdatePasswordSchema),
    authController.updatePassword
);

// Alta de clientes por personal de caja (administrador o vendedor)
router.post(
    '/create-user',
    isAdminOrVendedor,
    validateRequest(CreateUserSchema),
    authController.createUser
);

export default router;

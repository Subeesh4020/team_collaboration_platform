import { Router } from 'express';

import { authRateLimiter } from '@/shared/middleware/rateLimit';
import { validate } from '@/shared/middleware/validate';

import type { AuthController } from './auth.controller';
import { 
    loginSchema, 
    registerSchema, 
    forgotPasswordSchema, 
    resetPasswordSchema,
    verifyTokenSchema
} from './auth.schema';
import { requireRefreshToken } from "@/shared/middleware/refreshMiddleware";

export function createAuthRoutes(controller: AuthController): Router {
    const router = Router();

    router.post("/session", requireRefreshToken, controller.refresh);  
    router.post('/register', authRateLimiter, validate(registerSchema), controller.register);
    router.post('/login', authRateLimiter, validate(loginSchema), controller.login);
    router.post('/logout', controller.logout);
    router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), controller.forgotPassword);
    router.post('/reset-password/verify', authRateLimiter, validate(verifyTokenSchema),controller.verifyToken);
    router.post('/reset-password',  authRateLimiter, validate(resetPasswordSchema),  controller.resetPassword);
    router.post('/verify-email',  authRateLimiter, validate(verifyTokenSchema),  controller.verifyToken);

    return router;
}

import type { Request, Response } from 'express';

import { getValid } from '@/shared/middleware/validate';

import { 
    setSessionCookie, 
    readSessionCookie, 
    clearSessionCookie 
} from '@/shared/security/sessionCookie';
import { 
    loginSchema, 
    registerSchema, 
    forgotPasswordSchema, 
    resetPasswordSchema,
    verifyTokenSchema
} from './auth.schema';
import type { AuthService } from './auth.service';

export class AuthController {
    constructor(private readonly authService: AuthService) {}

    register = async (_req: Request, res: Response): Promise<void> => {
        const { body } = getValid<typeof registerSchema>(res);
        await this.authService.register(body);
        res.status(201).json({
            success: true,
            message: 'User registered'
        });
    };

    login = async (_req: Request, res: Response): Promise<void> => {
        const { body } = getValid<typeof loginSchema>(res);
        const { session, sessionToken } = await this.authService.login(body);
        setSessionCookie(res, sessionToken!);
        res.status(201).json(session);
    };

    refresh = async (_req: Request, res: Response) => {
        const { sub: userId, deviceId, role, email } = res.locals.refreshPayload;
        const oldRefToken = res.locals.refreshToken;
        const { session, sessionToken } = await this.authService.refresh({
            userId,
            deviceId,
            email,
            role,
        }, oldRefToken);
        setSessionCookie(res, sessionToken!);
        res.status(201).json(session);
    };

    logout = async (req: Request, res: Response): Promise<void> => {
        const refToken = readSessionCookie(req);
        const header = req.headers.authorization;
        let accToken = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : undefined;
       
        await this.authService.revokeSession(refToken, accToken);
        clearSessionCookie(res);
        res.status(204).send();
    };

    forgotPassword = async(req: Request, res: Response) => {
        const { body } = getValid<typeof forgotPasswordSchema>(res);
        await this.authService.forgotPassword(body.email);
        res.status(204).send();
    }

    resetPassword = async(req: Request, res: Response) => {
        const { body } = getValid<typeof resetPasswordSchema>(res);
        await this.authService.resetPassword(body.token, body.password);
        res.status(204).send();
    }

    verifyToken = async (_req: Request, res: Response): Promise<void> => {
        const { body } = getValid<typeof verifyTokenSchema>(res);
        await this.authService.verifyToken(_req.path, body.token);
        res.status(204).send();
    };

}

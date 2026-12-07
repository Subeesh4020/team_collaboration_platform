import crypto from 'crypto';
import {
    hash,
    saltHash 
} from '@/shared/security/hash';
import { BadRequestError } from '@/shared/errors/AppError';
import { env } from '@/config/env';
import type {
  SessionService,
  AuthResult,
  SessionInput,
} from "@/modules/session";
import type { UserService, User } from '@/modules/users';
import { MailService } from '@/modules/mail';
import { MongoAuthRepository } from './auth.repository';
import { 
    UnauthorizedError,
    ForbiddenError
} from '@/shared/errors/AppError';
import { UserRole } from "@/shared/types/auth";

const VERIFY_TTL_MINUTES = 30;

export class AuthService {
    constructor(
        private readonly users: UserService,
        private readonly sessions: SessionService,
        private readonly authRepo: MongoAuthRepository,
        private readonly mail: MailService,
    ) {};

    async register(input: {
        email: string;
        password: string;
        cPassword: string;
    }): Promise<void> {
        // 1. Create the user
        const user = await this.users.createUser(input);

        // 2. Generate and store the verification token in db
        const raw = crypto.randomBytes(32).toString('hex');
        await this.authRepo.create({
            userId: user.userId,
            tokenHash: hash(raw),
            expiresAt: new Date(Date.now() + VERIFY_TTL_MINUTES * 60 * 1000), // 30 min
        });

        // 3. Send the verification email via your injected mail service
        await this.mail.sendPasswordReset({
            templateName: 'verify-email',
            to: user.email,
            name: user.name,
            resetUrl: `${env.APP_URL}/verify-email?token=${raw}`,
            expiresInMinutes: VERIFY_TTL_MINUTES
        });
    };

    async login(body: {
        email: string;
        password: string;
        deviceId: string;
    }): Promise<AuthResult> {
        const user = await this.users.verifyCredentials(body.email, body.password);
        // Always use the exact same 401 error whether the user doesn't exist OR the password is wrong
        if (!user) throw new UnauthorizedError("Invalid email or password");

        if(!user.isVerified) throw new ForbiddenError(
            'Please verify your email address before logging in.',
            'email_not_verified',
        );

        return this.result({
            userId: user.userId,
            deviceId: body.deviceId,
            name: user.name,
            email: user.email,
            role: user.role,
        }, 'login');
    };

    async refresh(input: {
        userId: string;
        deviceId: string;
        email: string;
        role: UserRole;
    }, oldRefToken: string): Promise<AuthResult> {
        const result = await this.result(input, 'refresh', oldRefToken);
        if(result.sessionToken) {
            return result;
        } else {
            throw new UnauthorizedError('Unauthorized');
        }
    };

    async revokeSession(refToken?: string, accToken?: string): Promise<void> {
        await this.sessions.sessionRevoke(refToken, accToken);
    };

    async forgotPassword(email: string): Promise<void> {
        const user = await this.users.findByEmail(email);       // expose this on UserService
        if (!user) return;          // silent: same response either way

        await this.authRepo.deleteForUser(user.userId);          // only the latest link works
        const raw = crypto.randomBytes(32).toString('hex');
        await this.authRepo.create({
            userId: user.userId,
            tokenHash: hash(raw),
            expiresAt: new Date(Date.now() + VERIFY_TTL_MINUTES * 60 * 1000), // 30 min
        });
        await this.mail.sendPasswordReset({
            templateName: 'reset-password',
            to: user.email,
            name: user.name,
            resetUrl: `${env.APP_URL}/reset-password?token=${raw}`,
            expiresInMinutes: VERIFY_TTL_MINUTES
        });
    };

    async resetPassword(token: string, newPassword: string): Promise<void> {
        const record = await this.authRepo.consume(hash(token));
        if (!record) throw new BadRequestError('Reset link is invalid or has expired');
        const hashPassword = await saltHash(newPassword);
        await this.users.resetPassword(record.userId.toString(), hashPassword);   // hash with bcrypt + save
        await this.sessions.revokeAllForUser(record.userId.toString());          // updateMany on the session collection
    };

    async result(user: SessionInput, reqType: string, oldRefToken?: string): Promise<AuthResult> {
        return {
            session: this.sessions.issueFor(user),
            sessionToken: await this.sessions.createCookieToken(user, reqType, oldRefToken),
        }
    };

    async verifyToken(path: string, token: string): Promise<void> {
        const tokenUserId = await this.authRepo.getTokenDoc(hash(token), path);
        if (!tokenUserId) {
            if(path === '/reset-password/verify') {
                throw new BadRequestError('Password reset link is invalid or has expired');
            } else if(path === "/verify-email") {
                throw new BadRequestError('Email verification link is invalid or has expired');
            }
        }

        // Only for email verification to update verify status: true
        if (path === "/verify-email" && tokenUserId) {
            await this.users.updateVerifyStatus(tokenUserId, true);
        } 
    };
}

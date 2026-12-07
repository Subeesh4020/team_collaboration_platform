import type { User, UserService } from '@/modules/users';
import { UnauthorizedError } from '@/shared/errors/AppError';
import { SessionRepository } from './session.repository';
import type { WorkspaceService } from '@/modules/workspace';
import { SessionInput, Session, AuthResult } from "../session";

import { 
    signAccessToken, 
    signSessionToken,
    readSessionIdentity,
    readAccessIdentity
} from "@/shared/security/jwt";

export class SessionService {
    constructor(
        private readonly users: UserService,
        private readonly workspaces: WorkspaceService,
        private readonly repo: SessionRepository
    ) {}
    
  /** Builds the session returned after login/register. */
  issueFor(user: SessionInput): Session {
    return {
      user,
      workspace: this.workspaces.getCurrent(),
      accessToken: signAccessToken({
        sub: user.userId,
        deviceId: user.deviceId,
        email: user.email,
        role: user.role,
      }),
    };
  }
    async sessionRevoke(refToken?: string, accToken?: string): Promise<void> {
        const identity =
            (refToken ? readSessionIdentity(refToken) : null) ??
            (accToken ? readAccessIdentity(accToken) : null);

        if (identity) await this.repo.revokeToken({ 
            userId: identity.userId, 
            deviceId: identity.deviceId,
            email: '',
            role: "member"
        }, refToken);
    }
    
  async createCookieToken(userInput: SessionInput, reqType: string, oldRefToken?: string): Promise<string | null> {
    const sessionToken = signSessionToken({
      sub: userInput.userId,
      deviceId: userInput.deviceId,
      email: userInput.email,
      role: userInput.role,
    });

    let result: any = null;
    if(reqType === 'login') {
        await this.repo.setToken(sessionToken, userInput);
    } else {
        result = await this.repo.revokeToken(userInput, oldRefToken);
        if(result) {
            await this.repo.setToken(sessionToken, userInput);
        }
    }
    return (reqType === 'refresh' && result) ? sessionToken : reqType === 'login' ? sessionToken : null;
  }

  async revokeAllForUser(userId: string) {
    await this.repo.revokeAllSessions(userId);
  }

  /** Rebuilds the session for an already-authenticated user (fresh role, fresh token). */
  async getForUser(userId: string, deviceId: string): Promise<Session> {
    const user = await this.users.getById(userId);
    return this.issueFor({
      userId: user.userId,
      deviceId: deviceId,
      email: user.email,
      role: user.role
    });
  }
}

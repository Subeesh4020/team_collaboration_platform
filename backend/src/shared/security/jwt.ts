import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '@/config/env';
import type { UserRole } from '@/shared/types/auth';

export interface TokenPayload {
    sub: string;
    deviceId: string;
    email: string;
    role: UserRole;
}

export interface SessionIdentity {
  userId: string;
  deviceId: string;
}

// access: short-lived, sent as a Bearer header. session: long-lived, httpOnly cookie only.
type TokenType = 'access' | 'session';

export function sign(type: TokenType, payload: TokenPayload, expiresIn: SignOptions['expiresIn']): string {
    return jwt.sign({ ...payload, type: type }, env.JWT_REFRESH_SECRET, {
        expiresIn,
    });
}

export function verify(type: TokenType, token: string): TokenPayload {
    console.debug('env.JWT_REFRESH_SECRET -----------', env.JWT_REFRESH_SECRET); //
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    if (typeof decoded === 'string' || typeof decoded.sub !== 'string') {
        throw new Error('Invalid token payload');
    }
    return { sub: decoded.sub, deviceId: decoded.deviceId, email: decoded.email, role: decoded.role as UserRole };
}

export const signAccessToken = (p: TokenPayload) =>
  sign("access", p, "15m" as SignOptions["expiresIn"]);
export const verifyAccessToken = (t: string) => verify("access", t);
export const signSessionToken = (p: TokenPayload) => sign("session", p, "7d");
export const verifySessionToken = (t: string) => verify("session", t);

function toIdentity(decoded: string | jwt.JwtPayload, type: 'access' | 'session'): SessionIdentity | null {
  if (typeof decoded === 'string') return null;
  // Use whatever claim name your sign function writes for the token kind (your cookie shows `type`).
  if (decoded.type !== type) return null;
  if (typeof decoded.sub !== 'string' || typeof decoded.deviceId !== 'string') return null;
  return { userId: decoded.sub, deviceId: decoded.deviceId };
}

/** Cookie token: signature AND expiry are enforced. */
export function readSessionIdentity(token: string): SessionIdentity | null {
  try {
    return toIdentity(jwt.verify(token, env.JWT_REFRESH_SECRET), 'session');
  } catch {
    return null;
  }
}

/** Access token, used only to END a session: signature is enforced, expiry is not. */
export function readAccessIdentity(token: string): SessionIdentity | null {
  try {
    return toIdentity(jwt.verify(token, env.JWT_REFRESH_SECRET, { ignoreExpiration: true }), 'access');
  } catch {
    return null;
  }
}
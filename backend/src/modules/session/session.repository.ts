import { Types } from "mongoose";

import { hash } from '@/shared/security/hash';
import { SessionToken } from './session.model';

import { SessionModel } from "./session.model";
import { SessionInput } from './session.types';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * The only layer that knows about MongoDB. The service depends on this
 * interface, so tests can swap in an in-memory implementation.
 */
export interface SessionRepository {
  updateToken(sessionToken: string, inputData: SessionInput): Promise<void>;
}

export class SessionRepository {

  async setToken(sessionToken: string, userInput: SessionInput): Promise<void> {
    
        const record = await SessionModel.create(
            {
                userId: new Types.ObjectId(userInput.userId),
                userEmail: userInput.email,
                tokenHash: hash(sessionToken),
                deviceIdHash: hash(userInput.deviceId),
                issuedAt: Date.now(),
                expiresAt: new Date(Date.now() + SEVEN_DAYS_MS)
            }
        );
    }

    async revokeAllSessions(userId: string) {
        await SessionModel.updateMany(
            {   
                userId: new Types.ObjectId(userId), 
                revoked: false 
            },
            { 
                $set: { 
                    revoked: true 
                } 
            },
        );
    }

    async revokeToken(userInput: SessionInput, oldRefToken?: string): Promise<SessionToken | null> {
    
        const result = await SessionModel.findOneAndUpdate(
            {
                userId: new Types.ObjectId(userInput.userId),
                deviceIdHash: hash(userInput.deviceId),
                tokenHash: hash(oldRefToken!),
                revoked: false
            },
            {
                $set: {
                    revoked: true,
                },
            },
            {
                new: true,
                upsert: false,
            }
        );

        // Token reuse detected, revoke all sessions
        if(!result) {
            await SessionModel.updateMany(
                {
                    userId: new Types.ObjectId(userInput.userId),
                    revoked: false
                },
                {
                    $set: {
                        revoked: true,
                    },
                }
            );
        }
        return result;
    }
}

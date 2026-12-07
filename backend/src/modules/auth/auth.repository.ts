import { Types } from 'mongoose';
import { authTokenModel } from './';

export interface AuthRepository {
  deleteForUser(userId: string): Promise<void>;
  create(data: { userId: string; tokenHash: string; expiresAt: Date }): Promise<void>;
  consume(tokenHash: string): Promise<{ userId: string } | null>;
  getTokenDoc(tokenHash: string, path: string): Promise<string | null>;
}

export class MongoAuthRepository implements AuthRepository {
    async deleteForUser(userId: string): Promise<void> {
        await authTokenModel.deleteMany({ userId: new Types.ObjectId(userId) });
    }

    async create(d: { userId: string; tokenHash: string; expiresAt: Date }): Promise<void> {
        await authTokenModel.create({ ...d, userId: new Types.ObjectId(d.userId) });
    }

    async consume(tokenHash: string): Promise<{ userId: string } | null> {
        const doc = await authTokenModel
        .findOneAndDelete({ tokenHash, expiresAt: { $gt: new Date() } })
        .lean<{ userId: Types.ObjectId } | null>();
        return doc ? { userId: doc.userId.toString() } : null;
    }

    async getTokenDoc(tokenHash: string, path: string): Promise<string | null> {

        let tokenUserId: any = null;
        if(path === "/verify-email") {
            tokenUserId = await authTokenModel.findOneAndDelete(
                { tokenHash, expiresAt: { $gt: new Date() } },
                { userId: 1, _id: 0 }, // Projection: returns ONLY { userId }
            )
            .lean<{ userId: Types.ObjectId }>();
        } else {
            tokenUserId = await authTokenModel.findOne(
                { tokenHash, expiresAt: { $gt: new Date() } },
                { userId: 1, _id: 0 }, // Projection: returns ONLY { userId }
            )
            .lean<{ userId: Types.ObjectId }>();
        }

        return tokenUserId?.userId.toString() ?? null;
    }
}
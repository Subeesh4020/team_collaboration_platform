import { Types } from 'mongoose';

import type { Paginated } from '@/shared/types/pagination';
import { hash } from '@/shared/security/hash';

import { UserModel, type UserRecord } from './user.model';
import type {
  CreateUserData,
  ListUsersParams,
  UpdateUserData,
  User,
  UserWithPassword,
} from './user.types';

/**
 * The only layer that knows about MongoDB. The service depends on this
 * interface, so tests can swap in an in-memory implementation.
 */
export interface UserRepository {
  create(data: CreateUserData): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByEmailWithPassword(email: string): Promise<UserWithPassword | null>;
  list(params: ListUsersParams): Promise<Paginated<User>>;
  update(id: string, data: UpdateUserData): Promise<User | null>;
  updatePassword(userId: string, newPassword: string): Promise<void>;
  delete(id: string): Promise<boolean>;
  count(): Promise<number>;
  updateUserVerifyStatus(userId: string, status: boolean) : Promise<number>;
}

const toUser = (r: UserRecord): User => ({
    userId: r._id.toString(),
    email: r.email,
    name: r?.name,
    role: r?.role,
    isVerified: r?.isVerified,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
});

export class MongoUserRepository implements UserRepository {
    async create(data: CreateUserData): Promise<User> {
        const doc = await UserModel.create(data);
        return toUser(doc.toObject() as unknown as UserRecord);
    }

    async findById(id: string): Promise<User | null> {
        if (!Types.ObjectId.isValid(id)) return null;
        const record = await UserModel.findById(id).lean<UserRecord | null>();
        return record ? toUser(record) : null;
    }

    async findByEmail(email: string): Promise<User | null> {
        const record = await UserModel.findOne({ email }).lean<UserRecord | null>();
        return record ? toUser(record) : null;
    }

    async findByEmailWithPassword(
        email: string
    ): Promise<UserWithPassword | null> {
        const record = await UserModel.findOne({ email })
        .select("+passwordHash")
        .lean<UserRecord | null>();
        if (!record?.passwordHash) return null;
        return { ...toUser(record), passwordHash: record.passwordHash };
    }

    async list({ page, limit }: ListUsersParams): Promise<Paginated<User>> {
        const [records, total] = await Promise.all([
            UserModel.find()
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean<UserRecord[]>(),
            UserModel.countDocuments(),
        ]);
        return { items: records.map(toUser), total, page, limit };
    }

    async update(id: string, data: UpdateUserData): Promise<User | null> {
        if (!Types.ObjectId.isValid(id)) return null;
        const record = await UserModel.findByIdAndUpdate(
            id,
            { $set: data },
            { new: true, runValidators: true }
        ).lean<UserRecord | null>();
        return record ? toUser(record) : null;
    }

    async updatePassword(userId: string, hashPassword: string): Promise<void> {
        await UserModel.findOneAndUpdate(
            {
                _id: new Types.ObjectId(userId),
            },
            {
                $set: {
                    passwordHash: hashPassword,
                },
            },
            {
                upsert: false,
            }
        );
    }

    async delete(id: string): Promise<boolean> {
        if (!Types.ObjectId.isValid(id)) return false;
        const result = await UserModel.deleteOne({ _id: id });
        return result.deletedCount === 1;
    }

    count(): Promise<number> {
        return UserModel.countDocuments();
    }

    async updateUserVerifyStatus(userId: string, status: boolean): Promise<number> {
        const result = await UserModel.updateOne(
            { _id: userId },
            { $set: { isVerified: true } },
        );

        return result.matchedCount;
        
    }
}

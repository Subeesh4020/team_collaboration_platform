import { Schema, Model, model, type Types } from 'mongoose';

import { ROLES, type UserRole } from '@/shared/types/auth';

/** Shape of a user document as stored in MongoDB (what `.lean()` returns). */
export interface UserRecord {
    _id: Types.ObjectId;
    email: string;
    name: string;
    passwordHash?: string;
    role: UserRole;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<UserRecord>({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    
    // select:false -> never returned unless a query explicitly asks for it
    passwordHash: {
        type: String,
        required: true,
        select: false
    },
    
    role: {
        type: String,
        enum: [...ROLES],
        default: "member"
    },

    isVerified: {
        type: Boolean,
        default: false
    },
    
},  { timestamps: true });

export const UserModel: Model<UserRecord> = model<UserRecord>("users", userSchema);

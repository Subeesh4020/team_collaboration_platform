import { Schema, Model, model, type Types } from 'mongoose';

export interface AuthToken {
    userId: Types.ObjectId;
    tokenHash: string;
    expiresAt: Date;
}

const authTokenSchema = new Schema<AuthToken>({
    userId: { 
        type: Schema.Types.ObjectId, 
        required: true, 
        index: true 
    },
  
    tokenHash: { 
        type: String, 
        required: true, 
        unique: true 
    },
  
    expiresAt: { 
        type: Date, 
        required: true 
    },
});

authTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });   // auto-delete when expired

export const authTokenModel: Model<AuthToken> = model<AuthToken>("authtokens", authTokenSchema);
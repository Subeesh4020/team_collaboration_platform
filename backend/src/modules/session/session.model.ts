import { Schema, Model, model, type Types } from "mongoose";

import { ROLES, type UserRole } from "@/shared/types/auth";

/** Shape of a user document as stored in MongoDB (what `.lean()` returns). */
export interface SessionToken {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  userEmail: string;
  tokenHash: string;
  deviceIdHash: string;
  revoked: boolean;
  issuedAt: Date;
  expiresAt: Date;
}

const sessionSchema = new Schema<SessionToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
      index: true,
    },
      
    userEmail: {
      type: String,
      required: true,
    },
    
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    
    deviceIdHash: {
      type: String,
      required: true,
    },
  
    revoked: {
      type: Boolean,
      default: false,
    },
    
    issuedAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

export const SessionModel: Model<SessionToken> = model<SessionToken>(
  "sessions",
  sessionSchema
);

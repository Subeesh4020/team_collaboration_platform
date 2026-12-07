import crypto from "crypto";
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export const hash = (value: string): string => {
  return crypto.createHash("sha256").update(value).digest("hex");
};

export const saltHash = async(value: string): Promise<string> => {
    return await bcrypt.hash(value, SALT_ROUNDS);
};

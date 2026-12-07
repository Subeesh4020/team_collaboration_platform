// import { Types } from 'mongoose';
import type { UserRole } from "@/shared/types/auth";
import type { User } from '@/modules/users';
import type { Workspace } from '@/modules/workspace';

/** Same shape as the frontend's features/auth/types.ts `Session`. */
export interface Session {
  user: SessionInput;
  workspace: Workspace;
  /** Short-lived token for API and real-time requests. */
  accessToken: string;
}

export interface AuthResult {
  session: Session;
  sessionToken: string | null; // goes into the cookie, never into the JSON body
}

export interface SessionInput {
  userId: string;
  deviceId: string;
  name?: string;
  email: string;
  role: UserRole;
}
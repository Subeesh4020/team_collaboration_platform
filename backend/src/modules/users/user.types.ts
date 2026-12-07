import type { UserRole } from '@/shared/types/auth';

/** Domain user: never contains the password hash. */
export interface User {
    userId: string;
    email: string;
    name?: string | undefined;
    role: UserRole;
    isVerified: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

export interface CreateUserInput {
  email: string;
  password: string;
  cPassword: string;
}

export interface CreateUserData {
  email: string;
//   name: string;
  passwordHash: string;
  role?: UserRole;
}

export interface UpdateUserData {
  name?: string;
}

export interface ListUsersParams {
  page: number;
  limit: number;
}

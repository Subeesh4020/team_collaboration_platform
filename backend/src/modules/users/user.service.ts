import bcrypt from 'bcryptjs';

import { ConflictError, ForbiddenError, NotFoundError } from '@/shared/errors/AppError';
import { isAdminRole, type AuthUser, type UserRole } from '@/shared/types/auth';
import { saltHash } from '@/shared/security/hash';
import type { Paginated } from '@/shared/types/pagination';

import type { UserRepository } from './user.repository';
import type { CreateUserInput, ListUsersParams, UpdateUserData, User } from './user.types';

const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** Business rules for users. No Express and no Mongoose in here. */
export class UserService {
  constructor(private readonly repo: UserRepository) {}

  async createUser(input: CreateUserInput): Promise<User> {
    const email = normalizeEmail(input.email);
    if (await this.repo.findByEmail(email)) {
      throw new ConflictError("Email already in use");
    }
    const passwordHash = await saltHash(input.password);
    // The first person to register owns the workspace; everyone after is a member.
    // const role: UserRole = (await this.repo.count()) === 0 ? 'owner' : 'member';
    return this.repo.create({ email, passwordHash });
  }

  /** Returns the user if the credentials are valid, otherwise null. */
  async verifyCredentials(
    email: string,
    password: string
  ): Promise<User | null> {
    const record = await this.repo.findByEmailWithPassword(
      normalizeEmail(email)
    );
    // For no user or user with email not verified
    if (!record) return null;

    const matches = await bcrypt.compare(password, record.passwordHash);
    if (!matches) return null;
    const { passwordHash: _omit, ...user } = record;
    return user;
  }

  async getById(id: string): Promise<User> {
    const user = await this.repo.findById(id);
    if (!user) throw new NotFoundError("User not found");
    return user;
  }

  async findByEmail(email: string): Promise<User> {
    const user = await this.repo.findByEmail(email);
    if (!user) throw new NotFoundError("User not found");
    return user;
  }

  list(params: ListUsersParams): Promise<Paginated<User>> {
    return this.repo.list(params);
  }

  async updateProfile(
    actor: AuthUser,
    id: string,
    data: UpdateUserData
  ): Promise<User> {
    if (actor.id !== id && !isAdminRole(actor.role)) {
      throw new ForbiddenError("You can only edit your own profile");
    }
    const user = await this.repo.update(id, data);
    if (!user) throw new NotFoundError("User not found");
    return user;
  }

  async resetPassword(userId: string, hashPassword: string) {
    await this.repo.updatePassword(userId, hashPassword);
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.repo.delete(id);
    if (!deleted) throw new NotFoundError("User not found");
  }

  async updateVerifyStatus(userId: string, status: boolean) {
    const result = await this.repo.updateUserVerifyStatus(userId, status);
    if (result === 0) {
        throw new NotFoundError('User not found.');
    }
  }
}

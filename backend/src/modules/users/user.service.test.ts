import { beforeEach, describe, expect, it } from 'vitest';

import { ConflictError, ForbiddenError } from '@/shared/errors/AppError';
import type { Paginated } from '@/shared/types/pagination';

import type { UserRepository } from './user.repository';
import { UserService } from './user.service';
import type {
  CreateUserData,
  ListUsersParams,
  UpdateUserData,
  User,
  UserWithPassword,
} from './user.types';

const strip = ({ passwordHash: _omit, ...user }: UserWithPassword): User => user;

/** In-memory repository: proves the service has no dependency on MongoDB. */
class InMemoryUserRepository implements UserRepository {
  readonly all: UserWithPassword[] = [];
  private seq = 0;

  async create(data: CreateUserData): Promise<User> {
    const now = new Date();
    const record: UserWithPassword = {
      id: String(++this.seq),
      email: data.email,
      name: data.name,
      passwordHash: data.passwordHash,
      role: data.role ?? 'user',
      createdAt: now,
      updatedAt: now,
    };
    this.all.push(record);
    return strip(record);
  }

  async findById(id: string) {
    const r = this.all.find((u) => u.id === id);
    return r ? strip(r) : null;
  }

  async findByEmail(email: string) {
    const r = this.all.find((u) => u.email === email);
    return r ? strip(r) : null;
  }

  async findByEmailWithPassword(email: string) {
    return this.all.find((u) => u.email === email) ?? null;
  }

  async list({ page, limit }: ListUsersParams): Promise<Paginated<User>> {
    const items = this.all.slice((page - 1) * limit, page * limit).map(strip);
    return { items, total: this.all.length, page, limit };
  }

  async update(id: string, data: UpdateUserData) {
    const r = this.all.find((u) => u.id === id);
    if (!r) return null;
    if (data.name !== undefined) r.name = data.name;
    r.updatedAt = new Date();
    return strip(r);
  }

  async count() {
    return this.all.length;
  }

  async delete(id: string) {
    const index = this.all.findIndex((u) => u.id === id);
    if (index === -1) return false;
    this.all.splice(index, 1);
    return true;
  }
}

describe('UserService', () => {
  let repo: InMemoryUserRepository;
  let service: UserService;

  beforeEach(() => {
    repo = new InMemoryUserRepository();
    service = new UserService(repo);
  });

  it('normalizes the email and hashes the password', async () => {
    const user = await service.createUser({
      email: ' Ada@Example.com ',
      name: 'Ada',
      password: 'password123',
    });

    expect(user.email).toBe('ada@example.com');
    expect(user).not.toHaveProperty('passwordHash');
    expect(repo.all[0]?.passwordHash).not.toBe('password123');
  });

  it('makes the first user the owner and later users members', async () => {
    const first = await service.createUser({ email: 'a@x.com', name: 'A', password: 'password123' });
    const second = await service.createUser({ email: 'b@x.com', name: 'B', password: 'password123' });

    expect(first.role).toBe('owner');
    expect(second.role).toBe('member');
  });

  it('rejects a duplicate email', async () => {
    const input = { email: 'ada@example.com', name: 'Ada', password: 'password123' };
    await service.createUser(input);
    await expect(service.createUser(input)).rejects.toBeInstanceOf(ConflictError);
  });

  it('verifies credentials', async () => {
    await service.createUser({ email: 'ada@example.com', name: 'Ada', password: 'password123' });

    expect(await service.verifyCredentials('ada@example.com', 'password123')).not.toBeNull();
    expect(await service.verifyCredentials('ada@example.com', 'wrong-password')).toBeNull();
    expect(await service.verifyCredentials('nobody@example.com', 'password123')).toBeNull();
  });

  it("blocks editing someone else's profile unless admin", async () => {
    const target = await service.createUser({ email: 'a@x.com', name: 'A', password: 'password123' });
    const other = await service.createUser({ email: 'b@x.com', name: 'B', password: 'password123' });

    await expect(
      service.updateProfile({ id: other.id, role: 'user' }, target.id, { name: 'Hacked' }),
    ).rejects.toBeInstanceOf(ForbiddenError);

    const updated = await service.updateProfile({ id: other.id, role: 'admin' }, target.id, {
      name: 'Renamed',
    });
    expect(updated.name).toBe('Renamed');
  });
});

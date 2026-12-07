/** Same list and order as the frontend's src/types/role.ts. Keep them in sync. */
export const ROLES = ['owner', 'admin', 'member', 'guest'] as const;

export type UserRole = (typeof ROLES)[number];

const ADMIN_ROLES: readonly UserRole[] = ['owner', 'admin'];

export const isAdminRole = (role: UserRole): boolean => ADMIN_ROLES.includes(role);

/** The authenticated caller, attached to `req.user` by the authenticate middleware. */
export interface AuthUser {
  id: string;
  role: UserRole;
}

import { z } from 'zod';

const idParams = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id'),
});

export const listUsersSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});

export const getUserSchema = z.object({ params: idParams });

export const updateUserSchema = z.object({
  params: idParams,
  body: z.object({ name: z.string().trim().min(1).max(100) }),
});

export const deleteUserSchema = z.object({ params: idParams });

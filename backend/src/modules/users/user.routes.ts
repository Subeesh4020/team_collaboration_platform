import { Router } from 'express';

import { authenticate } from '@/shared/middleware/authenticate';
import { authorize } from '@/shared/middleware/authorize';
import { validate } from '@/shared/middleware/validate';

import type { UserController } from './user.controller';
import {
  deleteUserSchema,
  getUserSchema,
  listUsersSchema,
  updateUserSchema,
} from './user.schema';

/** Paths here are relative; the prefix (/users) is chosen in src/routes.ts. */
export function createUserRoutes(controller: UserController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/me', controller.me); // keep before '/:id'
  router.get('/', authorize('owner', 'admin'), validate(listUsersSchema), controller.list);
  router.get('/:id', validate(getUserSchema), controller.getById);
  router.patch('/:id', validate(updateUserSchema), controller.update);
  router.delete('/:id', authorize('owner', 'admin'), validate(deleteUserSchema), controller.remove);

  return router;
}

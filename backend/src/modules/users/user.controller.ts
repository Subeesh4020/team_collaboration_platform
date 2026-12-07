import type { Request, Response } from 'express';

import { getAuthUser } from '@/shared/middleware/authenticate';
import { getValid } from '@/shared/middleware/validate';

import {
  deleteUserSchema,
  getUserSchema,
  listUsersSchema,
  updateUserSchema,
} from './user.schema';
import type { UserService } from './user.service';

/** HTTP only: read the request, call the service, shape the response. */
export class UserController {
  constructor(private readonly service: UserService) {}

  me = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.service.getById(getAuthUser(req).id));
  };

  list = async (_req: Request, res: Response): Promise<void> => {
    const { query } = getValid<typeof listUsersSchema>(res);
    res.json(await this.service.list(query));
  };

  getById = async (_req: Request, res: Response): Promise<void> => {
    const { params } = getValid<typeof getUserSchema>(res);
    res.json(await this.service.getById(params.id));
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { params, body } = getValid<typeof updateUserSchema>(res);
    res.json(await this.service.updateProfile(getAuthUser(req), params.id, body));
  };

  remove = async (_req: Request, res: Response): Promise<void> => {
    const { params } = getValid<typeof deleteUserSchema>(res);
    await this.service.remove(params.id);
    res.status(204).send();
  };
}

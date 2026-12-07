import { UserController } from './user.controller';
import { MongoUserRepository } from './user.repository';
import { createUserRoutes } from './user.routes';
import { UserService } from './user.service';

/** Wires repository -> service -> controller -> router for this module. */
export function createUsersModule() {
  const repository = new MongoUserRepository();
  const service = new UserService(repository);
  const controller = new UserController(service);
  return { router: createUserRoutes(controller), service };
}

// Public API of the module. Other modules import from here, never from internal files.
export type { UserService } from './user.service';
export type { User } from './user.types';

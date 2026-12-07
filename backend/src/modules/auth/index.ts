import type { SessionService } from '@/modules/session';
import type { UserService } from '@/modules/users';
import { MailService } from '@/modules/mail';
import { MongoAuthRepository } from './auth.repository';

export { authTokenModel } from './authToken.model';
export { MongoAuthRepository };

import { AuthController } from './auth.controller';
import { createAuthRoutes } from './auth.routes';
import { AuthService } from './auth.service';

interface AuthModuleDeps {
  users: UserService;
  sessions: SessionService;
  authRepo: MongoAuthRepository;
  mail: MailService;
}

/** Auth depends on other modules only through their public APIs. */
export function createAuthModule({ users, sessions, authRepo, mail }: AuthModuleDeps) {
  const service = new AuthService(users, sessions, authRepo, mail);
  const controller = new AuthController(service);
  return { router: createAuthRoutes(controller), service };
}

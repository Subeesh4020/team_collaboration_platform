import { Router } from 'express';

import { 
    createAuthModule,
    MongoAuthRepository
} from '@/modules/auth';
import { createSessionModule, SessionRepository } from "@/modules/session";
import { createMailModule } from '@/modules/mail';
import { createUsersModule } from '@/modules/users';
import { createWorkspaceModule } from '@/modules/workspace';

/**
 * Composition root: builds every module and mounts it under a prefix.
 * To add a feature, create its module and add one line here.
 */
export function buildApiRouter(): Router {
    const users = createUsersModule();
    const workspace = createWorkspaceModule();
    const sessionRepo = new SessionRepository();
    const authRepo = new MongoAuthRepository();
    const mail = createMailModule();
    const session = createSessionModule({
      users: users.service,
      workspaces: workspace.service,
      sessionRepo: sessionRepo,
    });
    const auth = createAuthModule({ 
        users: users.service, 
        sessions: session.service, 
        authRepo: authRepo,
        mail: mail.service
    });

    const router = Router();

    // router.use("/session", session.router);
    router.use('/auth', auth.router);
    router.use('/users', users.router);
    
    return router;
}

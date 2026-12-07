import type { UserService } from '@/modules/users';
import type { WorkspaceService } from '@/modules/workspace';

// import { SessionController } from './session.controller';
// import { createSessionRoutes } from './session.routes';
import { SessionService } from './session.service';
import { SessionRepository } from './session.repository';
import { SessionModel } from "./session.model";

interface SessionModuleDeps {
    users: UserService;
    workspaces: WorkspaceService;
    sessionRepo: SessionRepository;
}

export function createSessionModule({
    users,
    workspaces,
    sessionRepo,
}: SessionModuleDeps) {
    const service = new SessionService(users, workspaces, sessionRepo);
    // const controller = new SessionController(service);
    return { service };
}

export type { SessionService } from './session.service';
export type { Session, AuthResult, SessionInput } from "./session.types";
export { SessionModel, SessionRepository };

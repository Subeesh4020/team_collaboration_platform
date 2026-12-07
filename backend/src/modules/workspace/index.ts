import { env } from '@/config/env';

import { WorkspaceService } from './workspace.service';

export function createWorkspaceModule() {
  const service = new WorkspaceService({ name: env.WORKSPACE_NAME, slug: env.WORKSPACE_SLUG });
  return { service };
}

export type { WorkspaceService } from './workspace.service';
export type { Workspace } from './workspace.types';

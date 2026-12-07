import type { Workspace } from './workspace.types';

interface WorkspaceConfig {
  name: string;
  slug: string;
}

/**
 * Single-workspace placeholder. When multiple workspaces are needed, add a model and
 * repository here and let sessions pick the workspace for the signed-in user.
 */
export class WorkspaceService {
  constructor(private readonly config: WorkspaceConfig) {}

  getCurrent(): Workspace {
    return { id: 'default', name: this.config.name, slug: this.config.slug };
  }
}

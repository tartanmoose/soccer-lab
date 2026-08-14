import type { WorkspaceSnapshot } from '../types/models';

const STORAGE_KEY = 'soccer_trainer_workspace_v2';
const WORKSPACE_VERSION = 4;

/**
 * Personal local workspace.
 *
 * Later multi-user path:
 * - swap this module for API calls keyed by ownerUserId
 * - keep WorkspaceSnapshot shape for import/export migration
 */
export function emptyWorkspace(ownerUserId: string | null = null): WorkspaceSnapshot {
  return {
    version: WORKSPACE_VERSION,
    ownerUserId,
    workspaceKind: 'family',
    workspaceKindChosen: false,
    workspaceName: '',
    athletes: [],
    sessions: [],
    reps: [],
    juggleLogs: [],
    activeAthleteId: null,
    rewardUnlocks: {},
    updatedAt: new Date().toISOString(),
  };
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function loadWorkspace(): WorkspaceSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyWorkspace();
    const parsed = JSON.parse(raw) as Partial<WorkspaceSnapshot>;
    if (!parsed || typeof parsed !== 'object') return emptyWorkspace();
    const base = emptyWorkspace(parsed.ownerUserId ?? null);
    const kind = parsed.workspaceKind;
    return {
      ...base,
      ...parsed,
      athletes: asArray(parsed.athletes),
      sessions: asArray(parsed.sessions),
      reps: asArray(parsed.reps),
      juggleLogs: asArray(parsed.juggleLogs),
      workspaceKind:
        kind === 'solo' || kind === 'family' || kind === 'club' ? kind : base.workspaceKind,
      workspaceKindChosen: Boolean(parsed.workspaceKindChosen),
      workspaceName: typeof parsed.workspaceName === 'string' ? parsed.workspaceName : '',
      rewardUnlocks: parsed.rewardUnlocks ?? {},
      version: WORKSPACE_VERSION,
    };
  } catch {
    return emptyWorkspace();
  }
}

export function saveWorkspace(workspace: WorkspaceSnapshot): void {
  const next: WorkspaceSnapshot = {
    ...workspace,
    version: WORKSPACE_VERSION,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function exportWorkspaceJson(): string {
  return JSON.stringify(loadWorkspace(), null, 2);
}

export function importWorkspaceJson(json: string): WorkspaceSnapshot {
  const parsed = JSON.parse(json) as WorkspaceSnapshot;
  if (!parsed?.athletes || !Array.isArray(parsed.athletes)) {
    throw new Error('Invalid workspace file');
  }
  const next: WorkspaceSnapshot = {
    ...emptyWorkspace(parsed.ownerUserId ?? null),
    ...parsed,
    version: WORKSPACE_VERSION,
    updatedAt: new Date().toISOString(),
  };
  saveWorkspace(next);
  return next;
}

export function clearWorkspace(): void {
  localStorage.removeItem(STORAGE_KEY);
}

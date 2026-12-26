import { createSeedWorkspace, WORKSPACE_STORAGE_VERSION } from '../domain/seedData.ts';
import type { WorkspaceState } from '../domain/types.ts';

const STORAGE_KEY = 'bidatlas_ai_workspace_v1';

export function loadWorkspace(): WorkspaceState {
  if (typeof window === 'undefined') {
    return createSeedWorkspace();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedWorkspace();
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    if (
      !parsed ||
      parsed.version !== WORKSPACE_STORAGE_VERSION ||
      !Array.isArray(parsed.opportunities) ||
      parsed.opportunities.length === 0 ||
      !Array.isArray(parsed.evidenceLibrary)
    ) {
      return createSeedWorkspace();
    }
    return parsed as WorkspaceState;
  } catch {
    return createSeedWorkspace();
  }
}

export function saveWorkspace(state: WorkspaceState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function resetWorkspaceStorage(): WorkspaceState {
  const fresh = createSeedWorkspace();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
  return fresh;
}

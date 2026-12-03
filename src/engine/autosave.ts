import type { AutosaveState } from '../types/siteforge.ts';

export const DEFAULT_AUTOSAVE_DEBOUNCE_MS = 1800;

export function createAutosaveState(lastSavedAt: string | null = null): AutosaveState {
  return {
    dirty: false,
    saving: false,
    revision: 0,
    lastSavedAt,
    lastError: null,
  };
}

export function markDocumentDirty(state: AutosaveState): AutosaveState {
  return {
    ...state,
    dirty: true,
    revision: state.revision + 1,
    lastError: null,
  };
}

export function markSaveStarted(state: AutosaveState): { next: AutosaveState; revision: number } {
  return {
    next: {
      ...state,
      saving: true,
      lastError: null,
    },
    revision: state.revision,
  };
}

export function markSaveSucceeded(
  state: AutosaveState,
  savedRevision: number,
  savedAt = new Date().toISOString()
): AutosaveState {
  const editedDuringSave = state.revision !== savedRevision;
  return {
    dirty: editedDuringSave,
    saving: false,
    revision: state.revision,
    lastSavedAt: savedAt,
    lastError: null,
  };
}

export function markSaveFailed(state: AutosaveState, message: string): AutosaveState {
  return {
    ...state,
    dirty: true,
    saving: false,
    lastError: message.trim() || 'Save failed',
  };
}

export function shouldScheduleAutosave(state: AutosaveState, enabled: boolean): boolean {
  return enabled && state.dirty && !state.saving;
}

export function formatAutosaveStatus(state: AutosaveState): string {
  if (state.saving) return 'Saving...';
  if (state.lastError) return 'Save failed';
  if (state.dirty) return 'Unsaved edits';
  return 'Saved';
}

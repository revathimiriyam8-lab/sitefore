import type { ShortcutActionId, ShortcutBinding } from '../types/siteforge.ts';

export interface ShortcutKeyEvent {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}

export interface EditableTargetLike {
  tagName?: string;
  isContentEditable?: boolean;
}

export const DEFAULT_SHORTCUTS: readonly ShortcutBinding[] = [
  { action: 'save', key: 's', mod: true, shift: false, allowInInput: true, label: 'Save project' },
  { action: 'redo', key: 'z', mod: true, shift: true, allowInInput: false, label: 'Redo' },
  { action: 'undo', key: 'z', mod: true, shift: false, allowInInput: false, label: 'Undo' },
  { action: 'duplicate', key: 'd', mod: true, shift: false, allowInInput: false, label: 'Duplicate element' },
  { action: 'delete', key: 'delete', mod: false, shift: false, allowInInput: false, label: 'Delete element' },
];

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

export function isEditableTarget(target: EditableTargetLike | null): boolean {
  if (!target) return false;
  if (target.isContentEditable) return true;
  return Boolean(target.tagName && EDITABLE_TAGS.has(target.tagName.toUpperCase()));
}

export function matchesShortcut(
  event: ShortcutKeyEvent,
  binding: ShortcutBinding
): boolean {
  if (!event.key) return false;
  const normalizedKey = event.key.toLowerCase();
  if (normalizedKey !== binding.key.toLowerCase()) return false;

  const hasMod = Boolean(event.ctrlKey || event.metaKey);
  const expectsMod = Boolean(binding.mod);
  if (hasMod !== expectsMod) return false;

  const hasShift = Boolean(event.shiftKey);
  const expectsShift = Boolean(binding.shift);
  if (hasShift !== expectsShift) return false;

  if (event.altKey) return false;
  return true;
}

export function resolveShortcutAction(
  event: ShortcutKeyEvent,
  editingText: boolean,
  bindings: readonly ShortcutBinding[] = DEFAULT_SHORTCUTS
): ShortcutActionId | null {
  for (const binding of bindings) {
    if (editingText && !binding.allowInInput) continue;
    if (matchesShortcut(event, binding)) {
      return binding.action;
    }
  }
  return null;
}

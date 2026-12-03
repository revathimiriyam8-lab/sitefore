import type { HistoryStack } from '../types/siteforge.ts';

export const DEFAULT_HISTORY_LIMIT = 40;

export function createHistoryStack<T>(
  initialPresent: T,
  limit = DEFAULT_HISTORY_LIMIT
): HistoryStack<T> {
  const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : DEFAULT_HISTORY_LIMIT;
  return {
    past: [],
    present: initialPresent,
    future: [],
    limit: safeLimit,
  };
}

export function canUndo<T>(stack: HistoryStack<T>): boolean {
  return stack.past.length > 0;
}

export function canRedo<T>(stack: HistoryStack<T>): boolean {
  return stack.future.length > 0;
}

export function pushHistoryState<T>(
  stack: HistoryStack<T>,
  nextPresent: T
): HistoryStack<T> {
  if (Object.is(nextPresent, stack.present)) {
    return stack;
  }
  const nextPast = [...stack.past, stack.present].slice(-stack.limit);
  return {
    past: nextPast,
    present: nextPresent,
    future: [],
    limit: stack.limit,
  };
}

export function replaceHistoryPresent<T>(
  stack: HistoryStack<T>,
  nextPresent: T
): HistoryStack<T> {
  if (Object.is(nextPresent, stack.present)) {
    return stack;
  }
  return {
    ...stack,
    present: nextPresent,
  };
}

export function undoHistory<T>(stack: HistoryStack<T>): HistoryStack<T> {
  if (stack.past.length === 0) return stack;
  const previous = stack.past[stack.past.length - 1];
  return {
    past: stack.past.slice(0, -1),
    present: previous,
    future: [stack.present, ...stack.future].slice(0, stack.limit),
    limit: stack.limit,
  };
}

export function redoHistory<T>(stack: HistoryStack<T>): HistoryStack<T> {
  if (stack.future.length === 0) return stack;
  const [nextPresent, ...restFuture] = stack.future;
  return {
    past: [...stack.past, stack.present].slice(-stack.limit),
    present: nextPresent,
    future: restFuture,
    limit: stack.limit,
  };
}

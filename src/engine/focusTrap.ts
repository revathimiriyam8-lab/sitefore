export interface AccessibleDialogProps {
  role: 'dialog';
  'aria-modal': 'true';
  'aria-labelledby': string;
}

export function buildAccessibleDialogProps(
  titleId: string
): AccessibleDialogProps {
  return {
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': titleId,
  };
}

export function getNextFocusTrapIndex(
  currentIndex: number,
  totalFocusable: number,
  shiftKey: boolean
): number {
  if (totalFocusable <= 0) return -1;
  if (currentIndex < 0 || currentIndex >= totalFocusable) {
    return shiftKey ? totalFocusable - 1 : 0;
  }
  if (shiftKey) {
    return (currentIndex - 1 + totalFocusable) % totalFocusable;
  }
  return (currentIndex + 1) % totalFocusable;
}

export function shouldCloseDialogOnKey(key: string): boolean {
  return key === 'Escape';
}

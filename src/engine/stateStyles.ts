import type {
  ElementStateStyles,
  ElementStyle,
  InteractionStyleState,
} from '../types/siteforge.ts';

export function resolveStateStyle(
  baseStyle: ElementStyle,
  stateStyles: ElementStateStyles | undefined,
  state: InteractionStyleState
): ElementStyle {
  if (!stateStyles || state === 'default') return { ...baseStyle };
  const override = stateStyles[state];
  if (!override) return { ...baseStyle };
  return {
    ...baseStyle,
    ...override,
  };
}

export function setStateStylePatch(
  stateStyles: ElementStateStyles | undefined,
  state: Exclude<InteractionStyleState, 'default'>,
  patch: Partial<ElementStyle>
): ElementStateStyles {
  return {
    ...(stateStyles ?? {}),
    [state]: {
      ...(stateStyles?.[state] ?? {}),
      ...patch,
    },
  };
}

export function clearStateStyle(
  stateStyles: ElementStateStyles | undefined,
  state: Exclude<InteractionStyleState, 'default'>
): ElementStateStyles {
  const next: ElementStateStyles = { ...(stateStyles ?? {}) };
  delete next[state];
  return next;
}

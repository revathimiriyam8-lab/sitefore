export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  targetArea: 'templates' | 'canvas' | 'inspector' | 'viewport' | 'export';
}

export interface OnboardingState {
  active: boolean;
  completed: boolean;
  stepIndex: number;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'pick-template',
    title: 'Choose a Template or Blank Canvas',
    description: 'Start from a curated template or build your layout from scratch.',
    targetArea: 'templates',
  },
  {
    id: 'edit-canvas',
    title: 'Add and Arrange Blocks',
    description: 'Drag components onto the canvas and double-click text to edit inline.',
    targetArea: 'canvas',
  },
  {
    id: 'style-inspector',
    title: 'Customize Styles & Tokens',
    description: 'Adjust typography, spacing, colors, and borders in the right inspector.',
    targetArea: 'inspector',
  },
  {
    id: 'responsive-check',
    title: 'Preview Desktop, Tablet, and Mobile',
    description: 'Switch breakpoints to fine-tune responsive overrides.',
    targetArea: 'viewport',
  },
  {
    id: 'export-site',
    title: 'Export Standalone Static Site',
    description: 'Download a clean HTML/CSS/JS ZIP ready for any static host.',
    targetArea: 'export',
  },
];

export function createOnboardingState(startActive = true): OnboardingState {
  return {
    active: startActive,
    completed: false,
    stepIndex: 0,
  };
}

export function advanceOnboarding(state: OnboardingState): OnboardingState {
  if (!state.active) return state;
  if (state.stepIndex >= ONBOARDING_STEPS.length - 1) {
    return { active: false, completed: true, stepIndex: ONBOARDING_STEPS.length - 1 };
  }
  return { ...state, stepIndex: state.stepIndex + 1 };
}

export function retreatOnboarding(state: OnboardingState): OnboardingState {
  if (!state.active) return state;
  return { ...state, stepIndex: Math.max(0, state.stepIndex - 1) };
}

export function dismissOnboarding(state: OnboardingState): OnboardingState {
  return { ...state, active: false };
}

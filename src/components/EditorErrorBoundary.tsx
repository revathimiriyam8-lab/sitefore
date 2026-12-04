import React from 'react';
import { buildErrorRecoverySummary } from '../engine/errorRecovery.ts';

interface EditorErrorBoundaryProps {
  children: React.ReactNode;
  onReset?: () => void;
}

interface EditorErrorBoundaryState {
  hasError: boolean;
  error: unknown;
}

export class EditorErrorBoundary extends React.Component<
  EditorErrorBoundaryProps,
  EditorErrorBoundaryState
> {
  constructor(props: EditorErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: unknown): EditorErrorBoundaryState {
    return { hasError: true, error };
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      const summary = buildErrorRecoverySummary(this.state.error);
      return (
        <div
          role="alert"
          className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100"
        >
          <div className="max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-white">{summary.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{summary.message}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              Reload Editor View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

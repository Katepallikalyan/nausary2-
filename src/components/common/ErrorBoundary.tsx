import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Aranya Atelier UI error boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-forest-deep p-6 text-center text-ivory">
          <h1 className="font-display text-4xl font-medium">Scene paused safely</h1>
          <p className="mt-3 max-w-md text-sm text-ink-mist">
            A display surface encountered an interruption ({this.state.message}). Reload to
            restore the sanctuary.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full bg-gold-champagne px-6 py-3 text-sm font-semibold text-forest-deep"
          >
            Reload Showcase
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(readable) as { error?: string; operationType?: string };
      if (parsed.error) {
        readable = `${parsed.error}${parsed.operationType ? ` (${parsed.operationType})` : ''}`;
      }
    } catch {
      // Plain text error
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('HOLY WORD ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center p-6">
          <div className="liquid-glass-strong rounded-3xl max-w-md w-full p-7 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl hw-surface-subtle flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" style={{ color: 'var(--hw-gold)' }} />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-scripture text-xl font-semibold">Something interrupted HOLY WORD</h1>
              <p className="text-xs hw-text-muted leading-relaxed break-words">
                {this.state.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 rounded-2xl hw-btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload App</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

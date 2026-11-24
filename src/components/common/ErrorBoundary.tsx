import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by Rhea ErrorBoundary:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-space-950 text-slate-100">
          <div className="max-w-md w-full rounded-2xl border border-flare-500/30 bg-space-900/90 p-6 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-3 text-flare-400 mb-4">
              <div className="p-2.5 rounded-xl bg-flare-500/10 border border-flare-500/20">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-slate-100">Cosmic Disruption</h3>
                <p className="text-xs text-slate-400">An unexpected system state occurred</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 mb-4 leading-relaxed bg-space-950/70 p-3 rounded-lg border border-space-800 font-mono text-xs overflow-x-auto">
              {this.state.error?.message || 'Unknown runtime error occurred.'}
            </p>

            <div className="flex justify-end gap-2">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={this.handleReset}
              >
                Reload Universe
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

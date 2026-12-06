import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string | null;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error boundary catch:', error, info.componentStack);
  }

  private handleReload = (): void => {
    window.location.assign('/');
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
          <div className="w-full max-w-md rounded-card border bg-surface p-8 text-center shadow-elevated">
            <div className="bg-danger/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full text-danger">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-bold text-foreground">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              ShowTime ran into an unexpected display error. Reload to restore your session safely.
            </p>
            {this.state.errorMessage && (
              <p className="mt-3 rounded-md bg-surface-muted px-3 py-2 text-xs text-muted-foreground">
                {this.state.errorMessage}
              </p>
            )}
            <div className="mt-6 flex justify-center">
              <Button onClick={this.handleReload}>
                <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
                Return to ShowTime
              </Button>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

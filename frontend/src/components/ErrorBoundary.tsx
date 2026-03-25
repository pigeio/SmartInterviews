import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-10 m-10 bg-red-100 border-2 border-red-500 rounded text-red-900 absolute inset-0 z-50 overflow-auto">
          <h1 className="text-3xl font-bold mb-4">React App Crashed!</h1>
          <h2 className="text-xl font-semibold">{this.state.error && this.state.error.toString()}</h2>
          <details className="whitespace-pre-wrap mt-4 bg-white p-4 font-mono text-sm border border-red-300">
            {this.state.errorInfo?.componentStack}
          </details>
          <button 
            className="mt-6 px-4 py-2 bg-red-600 text-white rounded"
            onClick={() => this.setState({ hasError: false })}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

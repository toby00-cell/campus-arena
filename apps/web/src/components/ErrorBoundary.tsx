'use client';

import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f7faf5] text-[#191d19] flex items-center justify-center p-4">
          <div className="border-4 border-[#191d19] bg-[#ffdad6] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-8 max-w-md text-center">
            <span className="material-symbols-outlined text-6xl text-[#ba1a1a] mb-4">error</span>
            <h2 className="text-2xl font-bold uppercase mb-4 text-[#93000a]">E don happen!</h2>
            <p className="text-lg mb-6">Something went wrong. We dey work on am.</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-[#004328] text-white px-6 py-3 border-2 border-[#191d19] font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
            >
              Try Again
            </button>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="text-xs font-bold cursor-pointer">Error Details</summary>
                <pre className="mt-2 text-xs bg-[#f7faf5] p-4 border-2 border-[#191d19] overflow-auto">
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

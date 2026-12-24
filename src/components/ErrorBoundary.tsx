import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Something went wrong.' };
  }

  componentDidCatch(error: Error) {
    console.error('App error boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0B0D] text-white flex items-center justify-center p-6">
          <div className="max-w-md rounded-xl border border-white/15 bg-[#121216] p-6 text-center">
            <h1 className="font-display text-3xl font-bold uppercase">Display Error</h1>
            <p className="mt-2 text-sm text-zinc-400">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-md bg-[#FF7A00] px-4 py-2 text-sm font-semibold text-[#0B0B0D] cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

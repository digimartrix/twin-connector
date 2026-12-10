import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Application error caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060911] text-slate-100 flex items-center justify-center p-6 font-ui">
          <div className="max-w-md w-full bg-[#0C1220] border border-white/10 rounded-2xl p-8 text-center space-y-5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
              <AlertTriangle size={22} />
            </div>
            <div className="space-y-2">
              <h1 className="font-display font-bold text-xl text-white">Something went wrong</h1>
              <p className="text-xs text-slate-300 leading-relaxed">
                An unexpected error occurred while rendering this view. Reloading usually resolves it.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw size={15} /> Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}


import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F4] px-5 text-center text-[#261E19]">
          <div className="max-w-[440px] rounded-2xl border border-[#E7E0D6] bg-white p-8 shadow-sm">
            <h1 className="font-serif text-[26px] font-medium">
              Something went wrong
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-[#5B5047]">
              Please refresh the page to continue shopping on Anshaal Naturals.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#9E3E1F] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#843218] cursor-pointer"
            >
              Reload Store
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

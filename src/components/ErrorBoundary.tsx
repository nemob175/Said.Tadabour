import React from "react";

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
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || "Unexpected application error.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] dark:bg-[#0E1311] px-6 py-12 text-center">
          <div className="max-w-md rounded-xl border border-[#E5E1D8] dark:border-[#242D28] bg-white dark:bg-[#141A17] p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
              حدث خطأ غير متوقع
            </h2>
            <p className="text-xs text-[#52525B] dark:text-[#B8B4AA] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F22]"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

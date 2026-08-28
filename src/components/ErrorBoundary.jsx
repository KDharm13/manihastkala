import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center text-center p-4 bg-brand-bg dark:bg-brand-darkBg text-brand-text dark:text-brand-darkText">
          <h1 className="text-3xl font-serif font-bold text-brand-primary dark:text-brand-secondary">
            Something went wrong
          </h1>
          <p className="text-xs text-brand-muted mt-2">
            An error occurred while loading this page. Please try again or return home.
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false });
              window.location.href = '/';
            }}
            className="mt-6 px-6 py-2.5 bg-brand-primary text-white text-xs font-bold rounded-full hover:bg-brand-secondary shadow-premium transition-all active:scale-[0.98]"
          >
            Go to Homepage
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

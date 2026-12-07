import React, { type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export default class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: "",
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Caught by ErrorBoundary:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: "24px",
            background: "#f8fafc",
          }}
        >
          <div
            style={{
              maxWidth: "420px",
              width: "100%",
              padding: "20px",
              border: "1px solid #fecaca",
              borderRadius: "10px",
              background: "white",
              color: "#0f172a",
            }}
          >
            <h3 style={{ marginTop: 0 }}>Something went wrong in this section.</h3>
            {this.state.errorMessage && <p>{this.state.errorMessage}</p>}
            <button
              type="button"
              onClick={this.handleReset}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                padding: "8px 12px",
                background: "white",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

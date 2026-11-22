
import React, { Component } from "react";

/**
 * Reusable error boundary for React components.
 *
 * Catches rendering and Suspense errors in child components.
 *
 * Example:
 * <ModelErrorBoundary onError={handleError}>
 *   <Your3DModel />
 * </ModelErrorBoundary>
 */

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Model rendering error:", error);
    console.error("Error details:", errorInfo);

    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }

    return this.props.children;
  }
}

export default ModelErrorBoundary;
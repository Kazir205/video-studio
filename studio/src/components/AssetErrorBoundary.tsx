import React, { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
}

export class AssetErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(_error: Error): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.warn('AssetErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 28, borderRadius: 20, background: 'rgba(15,23,42,0.95)', border: '1.5px solid rgba(255,107,26,0.4)', color: '#F8FAFC', textAlign: 'center', width: '100%', maxWidth: 500 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#FF6B1A', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 6 }}>Motion Asset Safe Fallback</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{this.props.fallbackTitle || 'Visual Component Ready'}</div>
        </div>
      );
    }
    return this.props.children;
  }
}

import React, { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  assetId?: string;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class AssetErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error?.message || 'Unknown render error' };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.warn('AssetErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, borderRadius: 24, background: 'rgba(15,23,42,0.96)', border: '2px solid rgba(255,107,26,0.6)', color: '#F8FAFC', textAlign: 'center', width: '100%', maxWidth: 480, boxShadow: '0 20px 40px rgba(0,0,0,0.6)' }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#FF6B1A', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 8 }}>Motion Render Fallback Mode</div>
          <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 6 }}>{this.props.fallbackTitle || this.props.assetId || 'Visual Asset'}</div>
          <div style={{ fontSize: 12, color: '#94A3B8', fontFamily: 'monospace', wordBreak: 'break-all' }}>{this.state.errorMessage}</div>
        </div>
      );
    }
    return this.props.children;
  }
}

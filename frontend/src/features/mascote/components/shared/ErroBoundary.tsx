// Caminho: frontend/src/features/mascote/components/shared/ErroBoundary.tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErroBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErroBoundaryState {
  falhou: boolean;
}

export class ErroBoundary extends Component<
  ErroBoundaryProps,
  ErroBoundaryState
> {
  state: ErroBoundaryState = { falhou: false };

  static getDerivedStateFromError(): ErroBoundaryState {
    return { falhou: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {}

  render() {
    if (this.state.falhou) return this.props.fallback;
    return this.props.children;
  }
}
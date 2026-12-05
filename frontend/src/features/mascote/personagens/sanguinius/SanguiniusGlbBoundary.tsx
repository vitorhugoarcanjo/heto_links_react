// Caminho: frontend/src/features/mascote/personagens/sanguinius/SanguiniusGlbBoundary.tsx
import { Component, type ReactNode } from 'react';

interface GlbBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface GlbBoundaryState {
  falhou: boolean;
}

export class SanguiniusGlbBoundary extends Component<GlbBoundaryProps, GlbBoundaryState> {
  state: GlbBoundaryState = { falhou: false };

  static getDerivedStateFromError(): GlbBoundaryState {
    return { falhou: true };
  }

  componentDidCatch(err: Error) {
    console.error('[Sanguinius] falha ao carregar o .glb', err);
  }

  componentDidUpdate(prevProps: GlbBoundaryProps) {
    if (prevProps.children !== this.props.children && this.state.falhou) {
      this.setState({ falhou: false });
    }
  }

  render() {
    if (this.state.falhou) return this.props.fallback;
    return this.props.children;
  }
}

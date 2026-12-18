import React from 'react';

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
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Erro inesperado ao carregar o aplicativo.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#071020] p-6 text-[#f7f3ee]">
          <div className="max-w-lg rounded-3xl border border-white/15 bg-[#0b182c] p-6 shadow-2xl">
            <p className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
              MEU GRAVE · Recuperação
            </p>
            <h1 className="font-editorial mt-2 text-2xl text-[#f7f3ee]">
              Ocorreu uma falha inesperada
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#f7f3ee]/75">
              Seus registros locais continuam preservados neste dispositivo. Recarregue a página para retomar seu treino.
            </p>
            <pre className="mt-3 max-h-36 overflow-auto rounded-xl bg-black/30 p-3 text-[11px] text-[#f5cfb6]/80">
              {this.state.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-[#d48655] px-4 py-2 text-xs font-bold text-[#1a0d06] hover:bg-[#e09362]"
            >
              Recarregar aplicativo
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

import { Component, type ReactNode } from 'react';
import { translate } from '../../i18n';
import { store } from '../../services/storage';

interface State {
  error: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: false };

  static getDerivedStateFromError(): State {
    return { error: true };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const lang = store.get().language;
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-8 text-center">
        <p className="max-w-md text-xl font-bold">{translate(lang, 'error.generic')}</p>
        <button
          type="button"
          className="min-h-14 rounded-2xl bg-charcoal px-6 text-lg font-bold text-cream"
          onClick={() => {
            this.setState({ error: false });
            window.location.hash = '#/';
          }}
        >
          {translate(lang, 'error.goHome')}
        </button>
      </main>
    );
  }
}

import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="app-shell">
        <h1>Soccer Lab</h1>
        <p className="subtitle">Something went wrong loading this screen.</p>
        <div className="card">
          <p className="muted">{this.state.error.message}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            this.setState({ error: null });
            window.location.assign('/');
          }}
        >
          Reload home
        </button>
      </div>
    );
  }
}

import { Component, ReactNode } from "react";

type State = { error: Error | null };

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State { return { error }; }

  componentDidCatch(error: Error, info: unknown) {
    console.error("App error boundary caught:", error, info);
  }

  reset = () => {
    this.setState({ error: null });
    if (typeof window !== "undefined") window.location.href = "/";
  };

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen grid place-items-center p-6">
          <div className="max-w-md text-center glass rounded-3xl p-8">
            <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-3">Something hiccuped</div>
            <h1 className="font-display text-3xl text-glow-white mb-3">The screen tripped on itself.</h1>
            <p className="text-sm text-muted-foreground mb-6">
              Nothing was lost. Reload the page and Dev-Assistant picks up right where you left off.
            </p>
            <button onClick={this.reset} className="rounded-full px-5 py-2 bg-primary text-primary-foreground text-sm">
              Reload the app
            </button>
            <pre className="mt-6 text-[10px] text-left text-muted-foreground/70 overflow-auto max-h-32">
              {String(this.state.error?.message ?? this.state.error)}
            </pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

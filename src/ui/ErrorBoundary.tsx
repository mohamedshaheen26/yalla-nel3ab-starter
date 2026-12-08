import { Component, type ReactNode } from "react";

import { describeError } from "@/lib/crashGuard";
import { CrashScreen, CrashScreenFallback } from "@/ui/CrashScreen";

type Props = {
  children: ReactNode;
  // The outermost frame cannot use the app's own screen: if the theme or the
  // language provider is what broke, drawing with them breaks again. It gets a
  // plain one instead.
  bare?: boolean;
};

type State = { error: Error | null };

// A render error used to reach React Native's own handler, which closes a release
// build. This catches it first and puts a screen in its place, so the player stays
// in the app and can send us what happened.
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    console.warn("Screen error:", describeError(error), info.componentStack ?? "");
  }

  private reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;

    if (!error) return this.props.children;

    return this.props.bare ? (
      <CrashScreenFallback error={error} onRetry={this.reset} />
    ) : (
      <CrashScreen error={error} onRetry={this.reset} />
    );
  }
}

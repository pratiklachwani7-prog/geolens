import { createRoot } from 'react-dom/client';
import { Component } from 'react';
import type { ReactNode } from 'react';
import App from './App';
import './styles.css';
import './workbench.css';
import './experience.css';
import { registerPwa } from './pwa';

class AppBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="fatal-error">
        <h1>GeoLens needs a fresh look.</h1>
        <p>
          The interface encountered an error. Your saved workspace is still on
          this device.
        </p>
        <button onClick={() => location.reload()}>Reload GeoLens</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById('root')!).render(
  <AppBoundary>
    <App />
  </AppBoundary>,
);
void registerPwa();

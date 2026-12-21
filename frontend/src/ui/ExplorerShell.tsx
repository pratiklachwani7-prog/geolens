import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export type Destination = 'home' | 'map' | 'new' | 'layers' | 'saved';
const destinations: { id: Destination; label: string; path: string }[] = [
  {
    id: 'home',
    label: 'Home',
    path: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  },
  {
    id: 'map',
    label: 'Maps',
    path: 'm3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16',
  },
  {
    id: 'new',
    label: 'New pin',
    path: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12ZM9 9h6m-3-3v6',
  },
  {
    id: 'layers',
    label: 'Layers',
    path: 'm2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
  },
  { id: 'saved', label: 'Saved', path: 'M5 3h14v19l-7-5-7 5Z' },
];
function readDestination(): Destination {
  const value = location.hash.slice(1);
  return destinations.some((d) => d.id === value)
    ? (value as Destination)
    : 'home';
}
export function useDestination() {
  const [destination, setDestination] = useState(readDestination);
  useEffect(() => {
    const update = () => setDestination(readDestination());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const navigate = useCallback((next: Destination) => {
    if (location.hash !== `#${next}`) location.hash = next;
    setDestination(next);
  }, []);
  return [destination, navigate] as const;
}
export function ExplorerShell({
  destination,
  navigate,
  map,
  children,
  theme,
  placeCount,
  collapsed,
  onCollapse,
  expanded,
  onExpand,
  panelRequest = 0,
}: {
  destination: Destination;
  navigate: (d: Destination) => void;
  map: ReactNode;
  children: ReactNode;
  theme: 'light' | 'dark';
  placeCount: number;
  collapsed: boolean;
  onCollapse: () => void;
  expanded: boolean;
  onExpand: () => void;
  panelRequest?: number;
}) {
  type Sheet = 'peek' | 'medium' | 'expanded';
  const [sheetState, updateSheet] = useState<{ size: Sheet; request: number }>({
    size: 'medium',
    request: panelRequest,
  });
  const sheet: Sheet =
    sheetState.request === panelRequest ? sheetState.size : 'medium';
  function setSheet(next: Sheet | ((old: Sheet) => Sheet)) {
    updateSheet({
      size: typeof next === 'function' ? next(sheet) : next,
      request: panelRequest,
    });
  }
  const drag = useRef<number | null>(null);
  return (
    <div
      className={`app destination-${destination} ${expanded ? 'expanded' : ''} ${collapsed ? 'panel-collapsed' : ''}`}
      data-theme={theme}
    >
      <a
        className="skip-link"
        href="#workspace-panel"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('workspace-panel')?.focus();
        }}
      >
        Skip to location controls
      </a>
      <header className="app-header">
        <a
          className="brand"
          href="#home"
          aria-label="GeoLens home"
          onClick={() => navigate('home')}
        >
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="m7 30 11-22 15 22Z" />
            <circle cx="18" cy="8" r="4" />
            <circle cx="7" cy="30" r="4" />
            <circle cx="33" cy="30" r="4" />
          </svg>
          <span>
            GeoLens<span className="brand-dot">.</span>
          </span>
        </a>
        <span className="local-status">
          <i aria-hidden="true" />
          On this device{' '}
          <span className="header-count">{placeCount} places</span>
        </span>
      </header>
      <nav className="nav-rail" aria-label="Main navigation">
        {destinations.map((d) => (
          <a
            key={d.id}
            href={`#${d.id}`}
            aria-current={destination === d.id ? 'page' : undefined}
            onClick={() => navigate(d.id)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={d.path} />
            </svg>
            <span>{d.label}</span>
          </a>
        ))}
      </nav>
      <main className="explorer-main">
        <section className="map-section" aria-label="Map exploration">
          {map}
        </section>
        <aside
          className={`sidebar ${collapsed ? 'collapsed' : ''}`}
          data-sheet={sheet}
          id="workspace-panel"
          aria-label="Location workspace"
          tabIndex={-1}
        >
          <div className="sheet-controls">
            <button
              className="sheet-handle"
              aria-label="Cycle details sheet size"
              onPointerDown={(e) => {
                drag.current = e.clientY;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerUp={(e) => {
                if (
                  drag.current !== null &&
                  Math.abs(e.clientY - drag.current) > 30
                ) {
                  setSheet(e.clientY < drag.current ? 'expanded' : 'peek');
                  drag.current = null;
                } else {
                  drag.current = null;
                  setSheet((s) =>
                    s === 'peek'
                      ? 'medium'
                      : s === 'medium'
                        ? 'expanded'
                        : 'peek',
                  );
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSheet((s) =>
                    s === 'peek'
                      ? 'medium'
                      : s === 'medium'
                        ? 'expanded'
                        : 'peek',
                  );
                }
                if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setSheet('expanded');
                }
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setSheet('peek');
                }
              }}
            >
              <span />
            </button>
            <button
              className="text-button"
              onClick={() => setSheet('expanded')}
              aria-label="Expand details sheet"
            >
              Expand
            </button>
            <button
              className="text-button"
              onClick={() => setSheet('peek')}
              aria-label="Minimize details sheet"
            >
              Minimize
            </button>
          </div>
          <div className="sidebar-title">
            <div>
              <span className="panel-kicker">Your spatial workspace</span>
              <h1>
                {
                  {
                    home: 'GeoLens workspace',
                    map: 'Your places.',
                    new: 'Search and add',
                    layers: 'Layers and settings',
                    saved: 'Saved workspaces',
                  }[destination]
                }
              </h1>
            </div>
            <button
              className="collapse-button secondary"
              aria-label={collapsed ? 'Show panel' : 'Hide panel'}
              onClick={onCollapse}
              aria-expanded={!collapsed}
            >
              {collapsed ? 'Show panel' : 'Hide panel'}
            </button>
          </div>
          <div className="sidebar-content">{children}</div>
        </aside>
        <button
          className="panel-reopen secondary"
          onClick={onCollapse}
          hidden={!collapsed}
        >
          Show panel
        </button>
        {expanded && (
          <button className="exit-expanded secondary" onClick={onExpand}>
            Exit expanded
          </button>
        )}
      </main>
    </div>
  );
}

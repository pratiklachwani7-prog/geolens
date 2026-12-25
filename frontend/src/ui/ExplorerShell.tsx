import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { CSSProperties, ReactNode } from 'react';

export type Destination =
  | 'home'
  | 'map'
  | 'new'
  | 'trains'
  | 'measure'
  | 'layers'
  | 'saved'
  | 'settings';
const destinations: { id: Destination; label: string; path: string }[] = [
  {
    id: 'map',
    label: 'Places',
    path: 'M12 22s8-7 8-13a8 8 0 1 0-16 0c0 6 8 13 8 13Z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  },
  {
    id: 'trains',
    label: 'Trains',
    path: 'M6 3h12v14H6ZM9 7h6M6 11h12M8 21l2-4m6 4-2-4M9 14h.01M15 14h.01',
  },
  {
    id: 'layers',
    label: 'Layers',
    path: 'm2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
  },
  {
    id: 'measure',
    label: 'Measure',
    path: 'm3 17 14-14 4 4L7 21Zm10-10 3 3m-6 0 3 3m-6 0 3 3',
  },
  {
    id: 'saved',
    label: 'Maps',
    path: 'm3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16',
  },
];
function readDestination(): Destination {
  const value = location.hash.slice(1);
  return [
    ...destinations.map((d) => d.id),
    'new',
    'settings',
    'measure',
  ].includes(value)
    ? (value as Destination)
    : 'map';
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
type Sheet = 'peek' | 'medium' | 'expanded';
const LAYOUT_KEY = 'geolens.layout.v1';
function readLayout(): { width: number; sheet: Sheet } {
  try {
    const value = JSON.parse(localStorage.getItem(LAYOUT_KEY) ?? '{}');
    return {
      width:
        typeof value.width === 'number' && Number.isFinite(value.width)
          ? Math.max(300, Math.min(600, value.width))
          : 380,
      sheet: ['peek', 'medium', 'expanded'].includes(value.sheet)
        ? value.sheet
        : 'medium',
    };
  } catch {
    return { width: 380, sheet: 'medium' };
  }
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
  onSave,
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
  onSave: () => void;
}) {
  const [layout, setLayout] = useState(readLayout);
  const request = `${panelRequest}:${destination}`;
  const [sheetState, updateSheet] = useState({ size: layout.sheet, request });
  const sheet = sheetState.request === request ? sheetState.size : 'medium';
  function setSheet(size: Sheet) {
    updateSheet({ size, request });
  }
  const root = useRef<HTMLDivElement>(null),
    pane = useRef<HTMLElement>(null),
    content = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    type: 'width' | 'height';
    origin: number;
    value: number;
  } | null>(null);
  const frame = useRef(0),
    positions = useRef(new Map<Destination, number>());
  useLayoutEffect(() => {
    if (content.current)
      content.current.scrollTop = positions.current.get(destination) ?? 0;
  }, [destination]);
  useEffect(() => {
    try {
      localStorage.setItem(
        LAYOUT_KEY,
        JSON.stringify({ width: layout.width, sheet }),
      );
    } catch {
      /* Layout is optional; never replace workspace storage. */
    }
  }, [layout.width, sheet]);
  useEffect(() => {
    const viewport = window.visualViewport;
    const sync = () =>
      root.current?.style.setProperty(
        '--viewport-height',
        `${viewport?.height ?? window.innerHeight}px`,
      );
    sync();
    viewport?.addEventListener('resize', sync);
    window.addEventListener('resize', sync);
    return () => {
      viewport?.removeEventListener('resize', sync);
      window.removeEventListener('resize', sync);
      cancelAnimationFrame(frame.current);
    };
  }, []);
  function endDrag() {
    if (drag.current?.type === 'height' && pane.current && root.current) {
      cancelAnimationFrame(frame.current);
      const available = root.current
        .querySelector('.explorer-main')!
        .getBoundingClientRect().height;
      const height = pane.current.getBoundingClientRect().height;
      setSheet(
        height < available * 0.3
          ? 'peek'
          : height > available * 0.66
            ? 'expanded'
            : 'medium',
      );
      root.current.style.removeProperty('--sheet-drag');
    }
    drag.current = null;
  }
  return (
    <div
      ref={root}
      className={`app destination-${destination} ${expanded ? 'expanded' : ''} ${collapsed ? 'panel-collapsed' : ''}`}
      data-theme={theme}
      style={{ '--pane-width': `${layout.width}px` } as CSSProperties}
    >
      <a
        className="skip-link"
        href="#workspace-panel"
        onClick={(e) => {
          e.preventDefault();
          pane.current?.focus();
        }}
      >
        Skip to location controls
      </a>
      <header className="app-header">
        <a
          className="brand"
          href="#map"
          aria-label="GeoLens workspace"
          onClick={() => navigate('map')}
        >
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="m7 30 11-22 15 22Z" />
            <circle cx="18" cy="8" r="4" />
            <circle cx="7" cy="30" r="4" />
            <circle cx="33" cy="30" r="4" />
          </svg>
          <span>GeoLens</span>
        </a>
        <span className="workspace-identity">
          My map <small>{placeCount} places · on this device</small>
        </span>
        <div className="header-actions">
          <button className="primary header-save" onClick={onSave}>
            Save map
          </button>
          <button
            className="settings-button secondary"
            aria-label="Settings"
            aria-pressed={destination === 'settings'}
            onClick={() => {
              navigate('settings');
              if (collapsed) onCollapse();
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 3h6l1 3 3 1v10l-3 1-1 3H9l-1-3-3-1V7l3-1Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>
      </header>
      <nav className="nav-rail" aria-label="Main navigation">
        {destinations.map((d) => (
          <a
            key={d.id}
            href={`#${d.id}`}
            aria-current={
              destination === d.id ||
              (d.id === 'map' && ['new', 'home'].includes(destination))
                ? 'page'
                : undefined
            }
            onClick={() => {
              navigate(d.id);
              if (collapsed) onCollapse();
            }}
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
          {expanded && (
            <button className="exit-expanded secondary" onClick={onExpand}>
              Exit expanded
            </button>
          )}
        </section>
        <aside
          ref={pane}
          className={`sidebar ${collapsed ? 'collapsed' : ''}`}
          data-sheet={sheet}
          id="workspace-panel"
          aria-label="Location workspace"
          tabIndex={-1}
        >
          <div className="sheet-controls">
            <div
              className="sheet-handle"
              role="separator"
              tabIndex={0}
              aria-label="Resize task sheet"
              aria-orientation="horizontal"
              aria-valuemin={0}
              aria-valuemax={2}
              aria-valuenow={['peek', 'medium', 'expanded'].indexOf(sheet)}
              onPointerDown={(e) => {
                drag.current = {
                  type: 'height',
                  origin: e.clientY,
                  value: pane.current!.getBoundingClientRect().height,
                };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (drag.current?.type !== 'height') return;
                const available = root
                  .current!.querySelector('.explorer-main')!
                  .getBoundingClientRect().height;
                const height = Math.max(
                  88,
                  Math.min(
                    available - 104,
                    drag.current.value + drag.current.origin - e.clientY,
                  ),
                );
                cancelAnimationFrame(frame.current);
                frame.current = requestAnimationFrame(() =>
                  root.current?.style.setProperty(
                    '--sheet-drag',
                    `${height}px`,
                  ),
                );
              }}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={(e) => {
                if (['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
                  e.preventDefault();
                  setSheet(
                    e.key === 'ArrowUp' || e.key === 'End'
                      ? 'expanded'
                      : 'peek',
                  );
                }
              }}
            >
              <span />
            </div>
            <button
              className="text-button"
              aria-label="Minimize details sheet"
              onClick={() => setSheet('peek')}
            >
              Compact
            </button>
            <button
              className="text-button"
              aria-label="Medium details sheet"
              onClick={() => setSheet('medium')}
            >
              Half
            </button>
            <button
              className="text-button"
              aria-label="Expand details sheet"
              onClick={() => setSheet('expanded')}
            >
              Expand
            </button>
          </div>
          <div className="sidebar-title">
            <h1>
              {
                {
                  home: 'Find a place',
                  map: 'Find a place',
                  new: 'Find a place',
                  trains: 'Find a train',
                  measure: 'Measure geography',
                  layers: 'On this map',
                  saved: 'Your maps',
                  settings: 'Preferences',
                }[destination]
              }
            </h1>
            <button
              className="collapse-button secondary"
              aria-label={collapsed ? 'Show panel' : 'Hide panel'}
              onClick={onCollapse}
              aria-expanded={!collapsed}
            >
              {collapsed ? 'Show panel' : 'Hide panel'}
            </button>
          </div>
          <div
            className="sidebar-content"
            ref={content}
            onScroll={(e) =>
              positions.current.set(destination, e.currentTarget.scrollTop)
            }
          >
            {children}
          </div>
          <details className="panel-size-options">
            <summary>Panel size options</summary>
            <div>
              <button
                onClick={() => setLayout((old) => ({ ...old, width: 300 }))}
              >
                Compact panel
              </button>
              <button
                onClick={() => setLayout((old) => ({ ...old, width: 380 }))}
              >
                Comfortable panel
              </button>
              <button
                onClick={() => setLayout((old) => ({ ...old, width: 600 }))}
              >
                Wide panel
              </button>
              <button onClick={onCollapse}>Hide panel</button>
            </div>
          </details>
          <div
            className="pane-resize"
            role="separator"
            tabIndex={0}
            aria-label="Resize inspector"
            aria-orientation="vertical"
            aria-valuemin={300}
            aria-valuemax={600}
            aria-valuenow={Math.round(layout.width)}
            onPointerDown={(e) => {
              drag.current = {
                type: 'width',
                origin: e.clientX,
                value: layout.width,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (drag.current?.type !== 'width') return;
              const width = Math.max(
                300,
                Math.min(
                  600,
                  window.innerWidth - 348,
                  drag.current.value + e.clientX - drag.current.origin,
                ),
              );
              cancelAnimationFrame(frame.current);
              frame.current = requestAnimationFrame(() =>
                setLayout((old) => ({ ...old, width })),
              );
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={(e) => {
              if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
                e.preventDefault();
                setLayout((old) => ({
                  ...old,
                  width:
                    e.key === 'Home'
                      ? 300
                      : e.key === 'End'
                        ? 600
                        : Math.max(
                            300,
                            Math.min(
                              600,
                              old.width + (e.key === 'ArrowRight' ? 16 : -16),
                            ),
                          ),
                }));
              }
            }}
          />
        </aside>
        <button
          className="panel-reopen secondary"
          onClick={onCollapse}
          hidden={!collapsed}
        >
          Show panel
        </button>
      </main>
    </div>
  );
}

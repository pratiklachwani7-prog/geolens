import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import type { Place, Point, SortOrder, Mode, Camera } from './domain/types';
import {
  defaultSettings,
  initialWorkspace,
  isDuplicate,
  restoreWorkspace,
  STORAGE_KEY,
  transition,
} from './domain/workspace';
import { sortPoints } from './domain/spatial';
import { createGeocoder, defaults, readConfig } from './providers/photon';
import { MapView } from './map/MapView';
import type { MapRequest } from './map/MapView';
import { SearchPanel } from './ui/SearchPanel';
import { CoordinatesForm } from './ui/CoordinatesForm';
import { Appearance } from './ui/Appearance';
import { SpatialInfo } from './ui/SpatialInfo';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { PlaceCard } from './ui/PlaceCard';
import { ModeIcon } from './ui/ModeIcon';

const modes: {
  id: Mode;
  label: string;
  description: string;
}[] = [
  {
    id: 'markers',
    label: 'Markers only',
    description: 'See each place in context, without connections.',
  },
  {
    id: 'path',
    label: 'Connected path',
    description: 'Connect places in your chosen order. The path stays open.',
  },
  {
    id: 'shape',
    label: 'Closed shape',
    description:
      'Follow your order and close the outline. Reordering changes the shape.',
  },
  {
    id: 'all',
    label: 'All-to-all',
    description:
      'Connect every pair of places. Limited to 50 points to keep the map responsive.',
  },
  {
    id: 'hull',
    label: 'Convex hull',
    description:
      'The outer envelope ignores your ordering; interior points do not change its outline.',
  },
];

function readLocal() {
  try {
    return restoreWorkspace(localStorage.getItem(STORAGE_KEY));
  } catch {
    return {
      workspace: initialWorkspace(),
      warning:
        'Browser storage is unavailable. Changes will only last for this session.',
    };
  }
}

export default function App() {
  const [snapshot] = useState(readLocal);
  const [workspace, dispatch] = useReducer(transition, snapshot.workspace);
  const [storageWarning, setStorageWarning] = useState(snapshot.warning),
    [message, setMessage] = useState('');
  const [config, setConfig] = useState(defaults),
    [configReady, setConfigReady] = useState(false),
    [tab, setTab] = useState<'search' | 'bulk' | 'coordinates'>('search');
  const [editing, setEditing] = useState<Place | null>(null),
    [pinMode, setPinMode] = useState(false),
    [expanded, setExpanded] = useState(false),
    [collapsed, setCollapsed] = useState(false),
    [sort, setSort] = useState<SortOrder>('custom');
  const [request, setRequest] = useState<MapRequest>({ type: 'fit', token: 0 });
  const [confirmation, setConfirmation] = useState<'clear' | 'reset' | null>(
    null,
  );
  const askMap = useCallback(
    (type: MapRequest['type'], id?: string) =>
      setRequest((r) => ({ type, id, token: r.token + 1 })),
    [],
  );
  const select = useCallback(
    (id: string) => dispatch({ type: 'select', id }),
    [],
  );
  const camera = useCallback(
    (camera: Camera) => dispatch({ type: 'camera', camera }),
    [],
  );
  const editPlace = useCallback((place: Place) => {
    setTab('coordinates');
    setEditing(place);
    setPinMode(false);
  }, []);
  const removePlace = useCallback(
    (id: string) => {
      dispatch({ type: 'remove', id });
      setEditing((previous) => (previous?.id === id ? null : previous));
      askMap('fit');
    },
    [askMap],
  );
  const movePlace = useCallback((id: string, delta: number) => {
    setSort('custom');
    dispatch({ type: 'move', id, delta });
  }, []);
  const focusPlace = useCallback(
    (id: string) => {
      select(id);
      askMap('focus', id);
    },
    [select, askMap],
  );

  useEffect(() => {
    const abort = new AbortController();
    fetch(`${import.meta.env.BASE_URL}config.json`, {
      signal: AbortSignal.any([abort.signal, AbortSignal.timeout(5000)]),
      cache: 'no-cache',
    })
      .then((r) => {
        if (!r.ok) throw new Error('Configuration unavailable');
        return r.json();
      })
      .then((data) => setConfig(readConfig(data)))
      .catch(() => {
        if (!abort.signal.aborted)
          setMessage(
            'Provider configuration could not load. Using documented defaults.',
          );
      })
      .finally(() => {
        if (!abort.signal.aborted) setConfigReady(true);
      });
    return () => abort.abort();
  }, []);
  useEffect(() => {
    // Save committed state immediately: a debounce can lose points on fast reload/navigation.
    try {
      const raw = JSON.stringify(workspace);
      if (raw.length > 8_000_000) throw new Error('Storage size');
      localStorage.setItem(STORAGE_KEY, raw);
    } catch {
      queueMicrotask(() =>
        setStorageWarning(
          'Workspace could not be saved. Keep this page open; browser storage may be full or blocked.',
        ),
      );
    }
  }, [workspace]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinMode(false);
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  function add(place: Place) {
    if (isDuplicate(workspace.places, place)) {
      setMessage('This location is already in your workspace.');
      return false;
    }
    dispatch({ type: 'add', place });
    setSort('custom');
    setMessage(`${place.name} added to the map.`);
    askMap('fit');
    return true;
  }
  function addCustom(point: Point, name: string) {
    if (editing) {
      const candidate = { ...editing, ...point, name };
      if (
        isDuplicate(
          workspace.places.filter((p) => p.id !== editing.id),
          candidate,
        )
      )
        return false;
      dispatch({ type: 'edit', id: editing.id, name, ...point });
      setEditing(null);
      setMessage('Custom point updated.');
      askMap('fit');
      return true;
    }
    return add({
      id: `custom:${crypto.randomUUID()}`,
      name,
      ...point,
      kind: 'custom point',
      admin: 'User-defined coordinates',
      countryCode: '',
      custom: true,
      sequence: 0,
    });
  }
  function drop(point: Point) {
    setPinMode(false);
    addCustom(point, `Dropped pin ${workspace.places.length + 1}`);
  }
  function loadExample() {
    const sample: [string, number, number][] = [
      ['Ahmedabad', 23.0225, 72.5714],
      ['Vadodara', 22.3072, 73.1812],
      ['Surat', 21.1702, 72.8311],
      ['Rajkot', 22.3039, 70.8022],
      ['Mumbai', 19.076, 72.8777],
    ];
    sample.forEach(([name, lat, lon]) =>
      dispatch({
        type: 'add',
        place: {
          id: `example:${name}`,
          name,
          lat,
          lon,
          kind: 'city',
          admin: 'India · illustrative city center',
          countryCode: 'IN',
          custom: false,
          sequence: 0,
        },
      }),
    );
    setMessage(
      'Five example city centers added. These are built-in examples, not search results.',
    );
    askMap('fit');
  }
  const geocoder = useMemo(
    () => createGeocoder(config.photonUrl),
    [config.photonUrl],
  );
  const activeMode = modes.find((m) => m.id === workspace.settings.mode)!;
  return (
    <div className={`app ${expanded ? 'expanded' : ''}`}>
      <a className="skip-link" href="#workspace-panel">
        Skip to location controls
      </a>
      <header className="app-header">
        <a href="./" className="brand" aria-label="GeoLens home">
          <svg aria-hidden="true" viewBox="0 0 40 40">
            <path d="m7 31 11-23 15 23Z" />
            <circle cx="18" cy="8" r="4" />
            <circle cx="7" cy="31" r="4" />
            <circle cx="33" cy="31" r="4" />
          </svg>
          <span>
            GeoLens<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="header-divider" />
        <span className="header-title">Spatial explorer</span>
        <div className="local-status">
          <span aria-hidden="true" /> Local workspace
        </div>
      </header>
      <main className="workspace-layout">
        <aside
          className={`sidebar ${collapsed ? 'collapsed' : ''}`}
          id="workspace-panel"
          aria-label="Location workspace"
        >
          <div className="sidebar-title">
            <div>
              <span className="eyebrow">YOUR GEOGRAPHY, IN FOCUS</span>
              <h1>Explore the connections.</h1>
            </div>
            <button
              className="collapse-button secondary"
              onClick={() => setCollapsed((v) => !v)}
              aria-expanded={!collapsed}
            >
              {collapsed ? 'Show panel' : 'Hide panel'}
            </button>
          </div>
          <div className="sidebar-content">
            <p className="intro">
              Gather places. Discover their arrangement.
              <br />
              See the bigger picture.
            </p>
            <div className="entry-tabs" role="group" aria-label="Add locations">
              {(
                [
                  { id: 'search', label: 'Search' },
                  { id: 'bulk', label: 'Paste list' },
                  { id: 'coordinates', label: 'Coordinates' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  aria-pressed={tab === t.id}
                  onClick={() => {
                    setTab(t.id);
                    setEditing(null);
                    setPinMode(false);
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {tab === 'coordinates' ? (
              <CoordinatesForm
                key={editing?.id ?? 'new'}
                editing={editing}
                onSubmit={addCustom}
                onCancel={() => setEditing(null)}
                pinMode={pinMode}
                onDrop={() => {
                  setEditing(null);
                  setPinMode((v) => !v);
                }}
              />
            ) : configReady ? (
              <SearchPanel
                key={config.photonUrl}
                search={geocoder}
                bulk={tab === 'bulk'}
                onAdd={add}
              />
            ) : (
              <p role="status">Loading search provider…</p>
            )}
            <section
              className="places-section"
              aria-labelledby="places-heading"
            >
              <div className="section-heading">
                <h2 id="places-heading">
                  Your places{' '}
                  <span className="count">{workspace.places.length}</span>
                </h2>
                {workspace.places.length > 0 && (
                  <button
                    className="text-button"
                    onClick={() => setConfirmation('clear')}
                  >
                    Clear all
                  </button>
                )}
              </div>
              {workspace.places.length > 0 ? (
                <>
                  <label className="sort-label">
                    Arrange by
                    <select
                      value={sort}
                      onChange={(e) => {
                        const order = e.target.value as SortOrder;
                        setSort(order);
                        dispatch({
                          type: 'order',
                          places: sortPoints(workspace.places, order),
                        });
                      }}
                    >
                      <option value="custom">Custom order</option>
                      <option value="original">Original input order</option>
                      <option value="north">North → South</option>
                      <option value="south">South → North</option>
                      <option value="east">East → West</option>
                      <option value="west">West → East</option>
                    </select>
                  </label>
                  <ol className="place-list">
                    {workspace.places.map((p, i) => (
                      <PlaceCard
                        key={p.id}
                        place={p}
                        index={i}
                        last={i === workspace.places.length - 1}
                        selected={workspace.selectedId === p.id}
                        color={workspace.settings.markerColor}
                        onSelect={select}
                        onFocus={focusPlace}
                        onMove={movePlace}
                        onEdit={editPlace}
                        onRemove={removePlace}
                      />
                    ))}
                  </ol>
                </>
              ) : (
                <div className="empty-state">
                  <svg viewBox="0 0 80 60" aria-hidden="true">
                    <path d="m12 45 25-31 30 29-55 2" />
                    <circle cx="12" cy="45" r="4" />
                    <circle cx="37" cy="14" r="4" />
                    <circle cx="67" cy="43" r="4" />
                  </svg>
                  <strong>A fresh perspective starts here.</strong>
                  <p>
                    Search for your first place, or explore a familiar corner of
                    India.
                  </p>
                  <button className="secondary" onClick={loadExample}>
                    Try five Indian cities
                  </button>
                </div>
              )}
            </section>
            <Appearance
              settings={workspace.settings}
              onChange={(settings) => dispatch({ type: 'settings', settings })}
            />
            <div className="sidebar-footer">
              <span>Saved on this device · no account</span>
              <button
                className="text-button"
                onClick={() => setConfirmation('reset')}
              >
                Reset workspace
              </button>
            </div>
          </div>
        </aside>
        <div className="main-column">
          <section className="map-section" aria-label="Map exploration">
            <div className="map-topbar">
              <div>
                <span className="eyebrow">A DIFFERENT POINT OF VIEW</span>
                <h2>Every place has a relationship.</h2>
              </div>
              <div className="map-actions">
                <button className="secondary" onClick={() => askMap('reset')}>
                  India view
                </button>
                <button
                  className="secondary"
                  onClick={() => askMap('fit')}
                  disabled={!workspace.places.length}
                >
                  Fit places
                </button>
                <button
                  className="secondary"
                  onClick={() => setExpanded((v) => !v)}
                  aria-pressed={expanded}
                >
                  {expanded ? 'Exit expanded' : 'Expand map'}
                </button>
              </div>
            </div>
            <div
              className="mode-bar"
              role="group"
              aria-label="Visualization mode"
            >
              {modes.map((mode) => (
                <button
                  key={mode.id}
                  aria-pressed={workspace.settings.mode === mode.id}
                  onClick={() =>
                    dispatch({ type: 'settings', settings: { mode: mode.id } })
                  }
                >
                  <ModeIcon mode={mode.id} />
                  {mode.label}
                </button>
              ))}
            </div>
            <div className="map-wrap">
              {configReady ? (
                <MapView
                  workspace={workspace}
                  tileUrl={config.tileUrl}
                  pinMode={pinMode}
                  request={request}
                  onSelect={select}
                  onDrop={drop}
                  onCamera={camera}
                />
              ) : (
                <p className="map-loading" role="status">
                  Loading map configuration…
                </p>
              )}
              <div className="map-caption">
                <span className="compass" aria-hidden="true">
                  N ↑
                </span>
                <div>
                  <strong>
                    {pinMode
                      ? 'Click the map to place your pin'
                      : activeMode.label}
                  </strong>
                  <p>
                    {pinMode
                      ? 'One click adds a custom point. Cancel from Coordinates.'
                      : activeMode.description}
                  </p>
                </div>
              </div>
              <div className="map-legend">
                <span className="legend-point" /> Selected places{' '}
                <span className="legend-line" /> Geographical connections
              </div>
            </div>
          </section>
          <SpatialInfo
            places={workspace.places}
            mode={workspace.settings.mode}
          />
          <footer className="main-footer">
            <span>Don't just navigate geography. Understand it.</span>
            <span>GeoLens · Phase 1</span>
          </footer>
        </div>
      </main>
      <div className="announcements" aria-live="polite" aria-atomic="true">
        {message}
        {message && (
          <button
            aria-label="Dismiss notification"
            onClick={() => setMessage('')}
          >
            ×
          </button>
        )}
      </div>
      {storageWarning && (
        <div className="storage-warning" role="alert">
          {storageWarning}
          <button
            aria-label="Dismiss storage warning"
            onClick={() => setStorageWarning('')}
          >
            Dismiss
          </button>
        </div>
      )}
      {confirmation && (
        <ConfirmDialog
          action={confirmation}
          onCancel={() => setConfirmation(null)}
          onConfirm={() => {
            dispatch({ type: confirmation === 'clear' ? 'clear' : 'reset' });
            if (confirmation === 'reset')
              dispatch({ type: 'settings', settings: defaultSettings() });
            setEditing(null);
            setPinMode(false);
            setSort('custom');
            setConfirmation(null);
            askMap('reset');
            setMessage('Workspace cleared.');
          }}
        />
      )}
    </div>
  );
}

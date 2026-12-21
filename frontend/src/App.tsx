import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
  lazy,
  Suspense,
} from 'react';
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
import { PlaceList } from './ui/PlaceList';
import { ModeIcon } from './ui/ModeIcon';
import { ExplorerShell, useDestination } from './ui/ExplorerShell';
import { WorkspacePanel } from './features/workspaces/WorkspacePanel';
import { GroupPanel } from './features/groups/GroupPanel';
import {
  visiblePlaces,
  groupPoints,
  memberIds,
  geographicalLayers,
} from './features/groups/groups';
import { groupExtent } from './features/groups/comparison';
import { GroupAssignment } from './features/groups/GroupAssignment';
import { useRailwayCatalog } from './features/railway/useRailwayCatalog';
import { stationChoices } from './features/railway/provider';
const RailwayPanel = lazy(() => import('./features/railway/RailwayPanel'));
import { IndianBoundaryPanel } from './features/boundaries/IndianBoundaryPanel';
import { findIndianRegion } from './features/boundaries/indianRegions';
import type { ExplorationSettings, Workspace } from './domain/types';
import { SpatialTools } from './features/spatial/SpatialTools';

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
    const original = localStorage.getItem(STORAGE_KEY);
    return { ...restoreWorkspace(original), original };
  } catch {
    return {
      workspace: initialWorkspace(),
      original: null,
      warning:
        'Browser storage is unavailable. Changes will only last for this session.',
    };
  }
}

export default function App() {
  const [destination, navigate] = useDestination();
  const [preferences, setPreferences] = useState<{
    theme: 'light' | 'dark';
    units: 'km' | 'mi';
  }>(() => {
    try {
      const raw = JSON.parse(
        localStorage.getItem('geolens.preferences.v1') ?? '{}',
      );
      return {
        theme: raw.theme === 'dark' ? 'dark' : 'light',
        units: raw.units === 'mi' ? 'mi' : 'km',
      };
    } catch {
      return { theme: 'light', units: 'km' };
    }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
  }, [preferences.theme]);
  const [measuring, setMeasuring] = useState(false),
    [measured, setMeasured] = useState<Point[]>([]),
    [locating, setLocating] = useState(false);
  const [snapshot] = useState(readLocal);
  const [workspace, dispatch] = useReducer(transition, snapshot.workspace);
  const [searchFor, setSearchFor] = useState<'places' | 'trains'>('places'),
    [railDemoEnabled, setRailDemoEnabled] = useState(false),
    [railStationId, setRailStationId] = useState<string | null>(null);
  const railData = useRailwayCatalog(
    railDemoEnabled ||
      !!workspace.railwayLayers?.some(
        (l) => l.providerId === 'geolens-synthetic',
      ),
  );
  const [realServices, setRealServices] = useState<
    import('./features/railway/railway').RailwayService[]
  >([]);
  const railwayServices = useMemo(
    () => [...railData.services, ...realServices],
    [railData.services, realServices],
  );
  const acceptRealService = (
    service: import('./features/railway/railway').RailwayService,
  ) => {
    const next = [
      ...realServices.filter(
        (s) =>
          s.serviceId !== service.serviceId ||
          s.provenance.datasetVersion !== service.provenance.datasetVersion,
      ),
      service,
    ];
    if (
      next.length > 100 ||
      next.reduce((n, s) => n + s.stops.length, 0) > 10000
    )
      throw new Error(
        'Session railway catalog budget reached. Export current references before opening a fresh session.',
      );
    stationChoices([...railData.services, ...next]);
    setRealServices(next);
  };
  const [inlineSearch, setInlineSearch] = useState(false);
  const [panelRequest, setPanelRequest] = useState(0);
  useEffect(() => {
    if (panelRequest) document.getElementById('place-search')?.focus();
  }, [panelRequest]);
  const [newGroupId, setNewGroupId] = useState(''),
    [bulkIds, setBulkIds] = useState<string[]>([]),
    [bulkEnabled, setBulkEnabled] = useState(false);
  const toggleBulk = useCallback(
    (id: string) =>
      setBulkIds((old) =>
        old.includes(id) ? old.filter((item) => item !== id) : [...old, id],
      ),
    [],
  );
  const [storageWarning, setStorageWarning] = useState(snapshot.warning),
    [message, setMessage] = useState('');
  const selectRailStation = useCallback(
    (id: string) => {
      setRailStationId(id);
      setSearchFor('trains');
      navigate('new');
      setMessage(
        'Synthetic station selected. Details are available in New pin → Trains.',
      );
    },
    [navigate],
  );
  const [config, setConfig] = useState(defaults),
    [configReady, setConfigReady] = useState(false),
    [tab, setTab] = useState<'search' | 'bulk' | 'coordinates'>('search');
  const [editing, setEditing] = useState<Place | null>(null),
    [pinMode, setPinMode] = useState(false),
    [expanded, setExpanded] = useState(false),
    [collapsed, setCollapsed] = useState(false),
    [sort, setSort] = useState<SortOrder>('custom');
  const [request, setRequest] = useState<MapRequest>({ type: 'fit', token: 0 });
  const [creationToken, setCreationToken] = useState(0);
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
  const editPlace = useCallback(
    (place: Place) => {
      setSearchFor('places');
      navigate('new');
      setTab('coordinates');
      setEditing(place);
      setPinMode(false);
    },
    [navigate],
  );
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
      const previous = localStorage.getItem(STORAGE_KEY);
      if (
        snapshot.warning &&
        snapshot.original &&
        localStorage.getItem(`${STORAGE_KEY}.invalid-backup`) === null
      )
        localStorage.setItem(
          `${STORAGE_KEY}.invalid-backup`,
          snapshot.original,
        );
      if (
        previous &&
        ((workspace.groupSchemaVersion === 2 &&
          JSON.parse(previous).groupSchemaVersion !== 2) ||
          (workspace.railwaySchemaVersion === 1 &&
            JSON.parse(previous).railwaySchemaVersion !== 1)) &&
        localStorage.getItem(`${STORAGE_KEY}.pre-layers-backup`) === null
      )
        localStorage.setItem(
          `${STORAGE_KEY}.pre-layers-backup`,
          snapshot.original ?? previous,
        );
      localStorage.setItem(STORAGE_KEY, raw);
    } catch {
      queueMicrotask(() =>
        setStorageWarning(
          'Workspace could not be saved. Keep this page open; browser storage may be full or blocked.',
        ),
      );
    }
  }, [workspace, snapshot]);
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
    dispatch({
      type: 'add',
      place,
      ...(workspace.groups?.some((g) => g.id === newGroupId)
        ? { groupId: newGroupId }
        : {}),
    });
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
  const exploration: ExplorationSettings = workspace.exploration ?? {
    boundaryIds: [],
    boundaryStyle: {
      fillColor: '#4f63d8',
      outlineColor: '#2b3a9e',
      opacity: 0.18,
      weight: 2,
    },
    radius: { centerId: null, km: 10, visible: false, color: '#4f63d8' },
  };
  const replace = (next: Workspace) =>
    dispatch({ type: 'replace', workspace: next });
  const updateExploration = (changes: Partial<ExplorationSettings>) =>
    replace({ ...workspace, exploration: { ...exploration, ...changes } });
  const shownPlaces = useMemo(
    () => visiblePlaces({ places: workspace.places, groups: workspace.groups }),
    [workspace.places, workspace.groups],
  );
  const ungroupedPlaces = useMemo(
    () =>
      geographicalLayers({
        places: workspace.places,
        groups: workspace.groups,
        settings: workspace.settings,
      })[0].points,
    [workspace.places, workspace.groups, workspace.settings],
  );
  const mapWorkspace = useMemo(
    () => ({ ...workspace, places: shownPlaces }),
    [workspace, shownPlaces],
  );
  useEffect(() => {
    try {
      localStorage.setItem(
        'geolens.preferences.v1',
        JSON.stringify(preferences),
      );
    } catch {
      /* Session preferences remain usable when storage is unavailable. */
    }
  }, [preferences]);
  const fitBoundaries = (ids: string[]) => {
    const regions = ids.map(findIndianRegion).filter((r) => !!r);
    if (!regions.length) return;
    setRequest((r) => ({
      type: 'bounds',
      bounds: [
        Math.min(...regions.map((r) => r.bounds[0])),
        Math.min(...regions.map((r) => r.bounds[1])),
        Math.max(...regions.map((r) => r.bounds[2])),
        Math.max(...regions.map((r) => r.bounds[3])),
      ],
      token: r.token + 1,
    }));
  };
  function locate() {
    if (!navigator.geolocation) {
      setMessage('Location is unavailable. Add coordinates instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        setTab('coordinates');
        setSearchFor('places');
        navigate('new');
        addCustom(
          { lat: position.coords.latitude, lon: position.coords.longitude },
          'My location',
        );
      },
      () => {
        setLocating(false);
        setMessage(
          'Location could not be obtained. You can add coordinates instead.',
        );
      },
      { timeout: 10000, maximumAge: 60000, enableHighAccuracy: false },
    );
  }
  function openPlaceSearch() {
    setInlineSearch(true);
    setSearchFor('places');
    setTab('search');
    setEditing(null);
    setPinMode(false);
    setCollapsed(false);
    setPanelRequest((n) => n + 1);
    navigate('map');
  }
  const editor = (
    <>
      <label>
        Search for
        <select
          value={searchFor}
          onChange={(e) => setSearchFor(e.target.value as 'places' | 'trains')}
        >
          <option value="places">Places</option>
          <option value="trains">Trains</option>
        </select>
      </label>
      {searchFor === 'trains' ? (
        <Suspense fallback={<p role="status">Loading railway controls…</p>}>
          <RailwayPanel
            workspace={workspace}
            onChange={replace}
            services={railwayServices}
            onRealService={acceptRealService}
            loading={railData.loading}
            error={railData.error}
            retry={railData.retry}
            enabled={railDemoEnabled}
            onEnabled={setRailDemoEnabled}
            onFit={(bounds) =>
              setRequest((r) => ({
                type: 'bounds',
                bounds,
                token: r.token + 1,
              }))
            }
            selectedStationId={railStationId}
            onStation={selectRailStation}
          />
        </Suspense>
      ) : (
        <>
          <label>
            New locations group
            <select
              value={
                workspace.groups?.some((g) => g.id === newGroupId)
                  ? newGroupId
                  : ''
              }
              onChange={(e) => setNewGroupId(e.target.value)}
            >
              <option value="">Ungrouped</option>
              {workspace.groups?.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                  {g.visible ? '' : ' (hidden)'}
                </option>
              ))}
            </select>
          </label>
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
                setMeasuring(false);
                setPinMode((v) => !v);
                navigate('map');
              }}
            />
          ) : configReady ? (
            <SearchPanel
              key={config.photonUrl}
              search={geocoder}
              bulk={tab === 'bulk'}
              onAdd={add}
              addedIds={workspace.places.map((p) => p.id)}
            />
          ) : (
            <p role="status">Loading search provider…</p>
          )}
        </>
      )}
    </>
  );
  const membershipNames = useMemo(() => {
    const names = new Map<string, string>();
    for (const group of workspace.groups ?? [])
      for (const id of memberIds(workspace, group)) {
        const old = names.get(id);
        names.set(id, old ? `${old}, ${group.name}` : group.name);
      }
    return names;
  }, [workspace]);
  const groupControls = (
    <GroupPanel
      workspace={workspace}
      onChange={replace}
      onSelectGroup={(id) => {
        setNewGroupId(id);
        const extent = groupExtent(groupPoints(workspace, id));
        if (extent)
          setRequest((r) => ({
            type: 'bounds',
            bounds: extent.bounds,
            token: r.token + 1,
          }));
      }}
    />
  );
  const placeList = (
    <section className="places-section" aria-labelledby="places-heading">
      <div className="section-heading">
        <h2 id="places-heading">
          Locations <span className="count">{workspace.places.length}</span>
        </h2>
        <button className="secondary" onClick={openPlaceSearch}>
          Add location
        </button>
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
          <GroupAssignment
            workspace={workspace}
            selectedIds={bulkIds.filter((id) =>
              workspace.places.some((p) => p.id === id),
            )}
            enabled={bulkEnabled}
            onEnabled={() => setBulkEnabled((v) => !v)}
            onSelectAll={() => {
              setBulkEnabled(true);
              setBulkIds(workspace.places.map((p) => p.id));
            }}
            onClear={() => setBulkIds([])}
            onChange={replace}
          />
          <PlaceList
            places={workspace.places}
            selectedId={workspace.selectedId}
            color={workspace.settings.markerColor}
            bulkIds={bulkIds}
            membershipNames={membershipNames}
            onToggleBulk={bulkEnabled ? toggleBulk : undefined}
            onSelect={select}
            onFocus={focusPlace}
            onMove={movePlace}
            onEdit={editPlace}
            onRemove={removePlace}
            onReorder={(places) => {
              setSort('custom');
              dispatch({ type: 'order', places });
            }}
          />
        </>
      ) : (
        <div className="empty-state">
          <strong>Start somewhere.</strong>
          <p>Add places to discover their connections.</p>
          <button
            className="secondary"
            onClick={() => {
              loadExample();
              navigate('map');
            }}
          >
            Try five Indian cities
          </button>
          <button
            className="text-button"
            onClick={() => {
              setSearchFor('places');
              navigate('new');
            }}
          >
            Add your first place
          </button>
        </div>
      )}
    </section>
  );
  return (
    <>
      <ExplorerShell
        destination={destination}
        navigate={navigate}
        theme={preferences.theme}
        placeCount={workspace.places.length}
        collapsed={collapsed}
        onCollapse={() => setCollapsed((v) => !v)}
        expanded={expanded}
        onExpand={() => setExpanded((v) => !v)}
        panelRequest={panelRequest}
        map={
          <>
            <div className="map-topbar">
              <div className="map-context">
                <span className="context-dot" />
                {pinMode
                  ? 'Drop a pin'
                  : measuring
                    ? 'Click map to measure'
                    : 'Your world, connected'}
              </div>
              <div className="map-actions">
                <button className="secondary" onClick={openPlaceSearch}>
                  Search places
                </button>
                <button className="secondary" onClick={() => askMap('reset')}>
                  India view
                </button>
                <button
                  className="secondary"
                  onClick={() => askMap('fit')}
                  disabled={!mapWorkspace.places.length}
                >
                  Fit places
                </button>
                {workspace.groups?.length || workspace.railwayLayers?.length ? (
                  <button
                    className="secondary"
                    onClick={() => askMap('layers')}
                    disabled={railData.loading}
                  >
                    Fit all visible layers
                  </button>
                ) : null}
                <button
                  className="secondary"
                  onClick={locate}
                  disabled={locating}
                >
                  {locating ? 'Locating…' : 'My location'}
                </button>
                <button
                  className="secondary"
                  aria-pressed={expanded}
                  onClick={() => setExpanded((v) => !v)}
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
                  onClick={() => {
                    setCreationToken((n) => n + 1);
                    dispatch({ type: 'settings', settings: { mode: mode.id } });
                  }}
                >
                  <ModeIcon mode={mode.id} />
                  <span>{mode.label}</span>
                </button>
              ))}
            </div>
            <div
              className={`map-wrap ${creationToken > 0 && workspace.places.length <= 50 ? (creationToken % 2 ? 'path-build-a' : 'path-build-b') : ''}`}
            >
              {configReady ? (
                <MapView
                  workspace={mapWorkspace}
                  railwayServices={railwayServices}
                  railwayStatus={
                    railData.loading
                      ? 'Loading local fictional railway data…'
                      : railData.error
                  }
                  selectedRailStationId={railStationId}
                  onRailStationSelect={selectRailStation}
                  creationToken={creationToken}
                  tileUrl={config.tileUrl}
                  pinMode={pinMode}
                  request={request}
                  onSelect={select}
                  onDrop={drop}
                  onCamera={camera}
                  measuring={measuring}
                  measured={measured}
                  onMeasure={(p) =>
                    setMeasured((previous) =>
                      previous.length < 1000 ? [...previous, p] : previous,
                    )
                  }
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
                      : measuring
                        ? 'Measurement mode'
                        : workspace.groups?.length
                          ? `Ungrouped: ${activeMode.label}`
                          : activeMode.label}
                  </strong>
                  <p>
                    {pinMode
                      ? 'One click adds a custom point.'
                      : measuring
                        ? 'Click points on the map. Distance is geographical, not a travel route.'
                        : workspace.groups?.length
                          ? 'Global modes apply to ungrouped places. Each group keeps its own visualization mode.'
                          : activeMode.description}
                  </p>
                  {(pinMode || measuring) && (
                    <button
                      className="text-button"
                      onClick={() => {
                        setPinMode(false);
                        setMeasuring(false);
                      }}
                    >
                      Finish map action
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        }
      >
        {destination === 'home' && (
          <div className="home-view">
            <p className="intro">
              Search places and trains.
              <br />
              Manage geographical groups on one map.
            </p>

            <button
              className="primary wide"
              onClick={() => {
                setSearchFor('places');
                navigate('new');
              }}
            >
              Find a place <span aria-hidden="true">↗</span>
            </button>
            <div className="quick-actions">
              <button
                className="secondary"
                onClick={() => {
                  setTab('coordinates');
                  setSearchFor('places');
                  navigate('new');
                }}
              >
                Drop a custom pin
              </button>
              <button
                className="secondary"
                onClick={() => {
                  dispatch({ type: 'settings', settings: { mode: 'path' } });
                  navigate('map');
                }}
              >
                Create a path
              </button>
              <button
                className="secondary"
                onClick={() => {
                  dispatch({ type: 'settings', settings: { mode: 'hull' } });
                  navigate('map');
                }}
              >
                Explore an area
              </button>
              <button className="secondary" onClick={() => navigate('saved')}>
                Import a map
              </button>
            </div>
            <div className="overview-card">
              <span>Current workspace</span>
              <strong>
                {workspace.places.length} places in this workspace.
              </strong>
              <p>Saved locally on this device. No account needed.</p>
              <button className="text-button" onClick={() => navigate('map')}>
                Continue exploring →
              </button>
            </div>
            {workspace.places.length === 0 && (
              <button
                className="secondary wide"
                onClick={() => {
                  loadExample();
                  navigate('map');
                }}
              >
                Try five Indian cities
              </button>
            )}
            <a className="text-link" href="#saved">
              Open saved workspaces →
            </a>
          </div>
        )}
        {destination === 'new' && (
          <>
            {editor}
            {searchFor === 'places' && placeList}
          </>
        )}
        {destination === 'map' && (
          <>
            <div
              className="workspace-tools"
              role="group"
              aria-label="Workspace tools"
            >
              <button
                className="secondary"
                aria-expanded={inlineSearch && searchFor === 'places'}
                onClick={() => {
                  setInlineSearch((v) => (searchFor === 'places' ? !v : true));
                  setSearchFor('places');
                }}
              >
                Places search
              </button>
              <button
                className="secondary"
                aria-expanded={inlineSearch && searchFor === 'trains'}
                onClick={() => {
                  setInlineSearch((v) => (searchFor === 'trains' ? !v : true));
                  setSearchFor('trains');
                }}
              >
                Trains
              </button>
            </div>
            {inlineSearch && (
              <section className="inline-search" aria-label="Workspace search">
                {editor}
                <button
                  className="text-button"
                  onClick={() => setInlineSearch(false)}
                >
                  Close search
                </button>
              </section>
            )}
            {groupControls}
            {placeList}
            <SpatialInfo
              places={ungroupedPlaces}
              mode={workspace.settings.mode}
              units={preferences.units}
            />
            <SpatialTools
              places={mapWorkspace.places}
              selectedId={workspace.selectedId}
              radius={exploration.radius}
              onRadiusChange={(radius) => updateExploration({ radius })}
              measuring={measuring}
              onMeasuringChange={(value) => {
                setMeasuring(value);
                setPinMode(false);
              }}
              measured={measured}
              onClearMeasurements={() => setMeasured([])}
            />
            <div className="sidebar-footer workspace-footer">
              <button className="secondary" onClick={() => navigate('saved')}>
                Save current workspace
              </button>
              <a href="#saved">View saved workspaces</a>
            </div>
          </>
        )}
        {destination === 'layers' && (
          <>
            <label>
              App theme
              <select
                aria-label="App theme"
                value={preferences.theme}
                onChange={(e) =>
                  setPreferences((p) => ({
                    ...p,
                    theme: e.target.value as 'light' | 'dark',
                  }))
                }
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <label>
              Distance display units
              <select
                value={preferences.units}
                onChange={(e) =>
                  setPreferences((p) => ({
                    ...p,
                    units: e.target.value as 'km' | 'mi',
                  }))
                }
              >
                <option value="km">Kilometers</option>
                <option value="mi">Miles</option>
              </select>
            </label>
            <Appearance
              settings={workspace.settings}
              onChange={(settings) => dispatch({ type: 'settings', settings })}
            />
            <IndianBoundaryPanel
              selectedIds={exploration.boundaryIds}
              onSelectionChange={(boundaryIds) =>
                updateExploration({ boundaryIds })
              }
              onFit={fitBoundaries}
              style={{
                ...exploration.boundaryStyle,
                visible: exploration.boundaryStyle.visible ?? true,
              }}
              onStyleChange={(style) =>
                updateExploration({
                  boundaryStyle: { ...exploration.boundaryStyle, ...style },
                })
              }
            />
            {groupControls}
            <div className="sidebar-footer">
              <span>Local preferences · no account</span>
              <button
                className="text-button"
                onClick={() => setConfirmation('reset')}
              >
                Reset workspace
              </button>
            </div>
          </>
        )}
        {destination === 'saved' && (
          <WorkspacePanel
            workspace={workspace}
            onChange={(next) => {
              replace(next);
              setBulkIds([]);
              setBulkEnabled(false);
              setRailStationId(null);
            }}
            onOpen={(next) => {
              replace(next);
              setBulkIds([]);
              setBulkEnabled(false);
              setNewGroupId('');
              setRailStationId(null);
              setEditing(null);
              setPinMode(false);
              setMeasuring(false);
              setMeasured([]);
              askMap('fit');
              navigate('map');
            }}
          />
        )}
      </ExplorerShell>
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
    </>
  );
}

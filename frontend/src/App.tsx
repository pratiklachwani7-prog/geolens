import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useState,
  useRef,
  lazy,
  Suspense,
} from 'react';
import { useAppTheme } from './ui/useAppTheme';
import type { ThemeChoice } from './ui/useAppTheme';
import { useEntityChoice } from './ui/useEntitySelection';
import type {
  Place,
  PlaceStyle,
  Point,
  SortOrder,
  Mode,
  Camera,
} from './domain/types';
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
import type { SearchDraft } from './ui/SearchPanel';
import { CoordinatesForm } from './ui/CoordinatesForm';
import { Appearance } from './ui/Appearance';
import { MeasurePanel } from './ui/MeasurePanel';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { PlaceList } from './ui/PlaceList';
import { MapLegend } from './ui/MapLegend';
import { MapToolbar } from './ui/MapToolbar';
import { ExplorerShell, useDestination } from './ui/ExplorerShell';
import { WorkspacePanel } from './features/workspaces/WorkspacePanel';
import type { LibraryControl } from './features/workspaces/WorkspacePanel';
import { SharedMapDialog } from './features/share/SharedMapDialog';
import type { MapCapture } from './features/export/captureMap';
import type { DetailStyle } from './map/detailedBasemap';
import { GroupPanel } from './features/groups/GroupPanel';
import {
  visiblePlaces,
  groupPoints,
  memberIds,
  markerGroupView,
  addMembers,
  moveMembers,
} from './features/groups/groups';
import { groupExtent } from './features/groups/comparison';
import { GroupAssignment } from './features/groups/GroupAssignment';
import { stationChoices } from './features/railway/provider';
import type { RailwayMatch } from './features/railway/provider';
import { addTrainLayer, trainMetrics } from './features/railway/layers';
const RailwayPanel = lazy(() => import('./features/railway/RailwayPanel'));
const ShareDialog = lazy(() => import('./features/export/ShareDialog'));
import { IndianBoundaryPanel } from './features/boundaries/IndianBoundaryPanel';
import { findIndianRegion } from './features/boundaries/indianRegions';
import type { ExplorationSettings, Workspace } from './domain/types';
import { SpatialTools } from './features/spatial/SpatialTools';

const DETAIL_STYLES: DetailStyle[] = ['detail', 'liberty', 'bright'];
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
    const restored = restoreWorkspace(original, { repair: true });
    return {
      ...restored,
      original,
      warning: restored.repaired
        ? `This map contained ${restored.repaired} out-of-date reference${restored.repaired === 1 ? '' : 's'} to removed places or groups. They were cleaned up; a copy of the original is kept on this device.`
        : restored.warning,
    };
  } catch {
    return {
      workspace: initialWorkspace(),
      original: null,
      repaired: 0,
      warning:
        'Browser storage is unavailable. Changes will only last for this session.',
    };
  }
}

/** What another tab can change. Camera and focus belong to each tab. */
function sharedContent(workspace: Workspace) {
  return JSON.stringify({ ...workspace, camera: null, selectedId: null });
}

export default function App() {
  const libraryControl = useRef<LibraryControl>(null);
  const captureRef = useRef<(() => Promise<MapCapture>) | null>(null);
  const setCapture = useCallback((next: (() => Promise<MapCapture>) | null) => {
    captureRef.current = next;
  }, []);
  const [sharing, setSharing] = useState(false);
  const [received, setReceived] = useState<{
    name: string;
    workspace: Workspace;
  } | null>(null);
  const [destination, navigate] = useDestination();
  const [preferences, setPreferences] = useState<{
    theme: ThemeChoice;
    units: 'km' | 'mi';
  }>(() => {
    try {
      const raw = JSON.parse(
        localStorage.getItem('geolens.preferences.v1') ?? '{}',
      );
      return {
        theme: ['light', 'dark'].includes(raw.theme) ? raw.theme : 'system',
        units: raw.units === 'mi' ? 'mi' : 'km',
      };
    } catch {
      return { theme: 'system', units: 'km' };
    }
  });
  const appTheme = useAppTheme(preferences.theme);
  const [measuring, setMeasuring] = useState(false),
    [measured, setMeasured] = useState<Point[]>([]),
    [locating, setLocating] = useState(false);
  const [snapshot] = useState(readLocal);
  const [workspace, dispatch] = useReducer(transition, snapshot.workspace);
  // Event actions use the latest committed canonical workspace without making
  // every memoized place row receive a new callback on camera-only changes.
  const committedWorkspace = useRef(workspace);
  useLayoutEffect(() => {
    committedWorkspace.current = workspace;
  }, [workspace]);
  const [railStationId, setRailStationId] = useState<string | null>(null);
  const [railLayerId, setRailLayerId] = useState<string | null>(null);
  const [railReturn, setRailReturn] = useState(false);
  const [railPreview, setRailPreview] = useState<RailwayMatch | null>(null);
  const [layerKind, setLayerKind] = useState<
    'groups' | 'trains' | 'boundaries'
  >('groups');
  const [placeIntent, setPlaceIntent] = useState<'find' | 'list'>('find');
  const [detailedBasemap, setDetailedBasemap] = useState<DetailStyle | null>(
    () => {
      try {
        const saved = localStorage.getItem('geolens.basemap.v1');
        return DETAIL_STYLES.find((style) => style === saved) ?? null;
      } catch {
        return null;
      }
    },
  );
  const chooseBasemap = (value: string) => {
    const detail = DETAIL_STYLES.find((style) => style === value) ?? null;
    setDetailedBasemap(detail);
    try {
      localStorage.setItem('geolens.basemap.v1', detail ?? 'legacy');
    } catch {
      /* Optional map preference. */
    }
    dispatch({
      type: 'settings',
      settings: { theme: value === 'street' ? 'standard' : 'grid' },
    });
  };
  const [realServices, setRealServices] = useState<
    import('./features/railway/railway').RailwayService[]
  >([]);
  const railwayServices = realServices;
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
    stationChoices(next);
    setRealServices(next);
  };
  const [panelRequest, setPanelRequest] = useState(0);
  const [searchDraft, setSearchDraft] = useState<SearchDraft>({
    query: '',
    paste: '',
    split: false,
  });
  useEffect(() => {
    if (panelRequest) document.getElementById('place-search')?.focus();
  }, [panelRequest]);
  const [groupChoice, setGroupChoice] = useEntityChoice(workspace.groups);
  const newGroupId = groupChoice ?? '';
  const setNewGroupId = (id: string) => setGroupChoice(id || null);
  const [bulkIds, setBulkIds] = useState<string[]>([]),
    [bulkEnabled, setBulkEnabled] = useState(false);
  const toggleBulk = useCallback(
    (id: string) =>
      setBulkIds((old) =>
        old.includes(id) ? old.filter((item) => item !== id) : [...old, id],
      ),
    [],
  );
  const [storageWarning, setStorageWarning] = useState(snapshot.warning),
    [notice, setNotice] = useState<{
      text: string;
      kind: 'routine' | 'warning';
      id: number;
    } | null>(null);
  const noticeSequence = useRef(0);
  const setMessage = useCallback(
    (text: string, kind: 'routine' | 'warning' = 'routine') => {
      const next = text ? { text, kind, id: ++noticeSequence.current } : null;
      setNotice((previous) =>
        next && kind === 'routine' && previous?.kind === 'warning'
          ? previous
          : next,
      );
    },
    [],
  );
  const message = notice?.text ?? '';
  const assignPlace = useCallback(
    (placeId: string, groupId: string, move: boolean) => {
      try {
        const current = committedWorkspace.current;
        const next = (move ? moveMembers : addMembers)(current, groupId, [
          placeId,
        ]);
        dispatch({ type: 'replace', workspace: next });
        setMessage('Group membership updated.');
        return true;
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : 'Group assignment failed.',
          'warning',
        );
        return false;
      }
    },
    [setMessage],
  );
  const selectRailStation = useCallback(
    (id: string) => {
      setRailStationId(id);
      setLayerKind('trains');

      navigate('layers');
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
    (id: string) => {
      dispatch({ type: 'toggle-focus', id });
      setPlaceIntent('list');
      navigate('map');
    },
    [navigate],
  );
  const camera = useCallback(
    (camera: Camera) => dispatch({ type: 'camera', camera }),
    [],
  );
  const clearFocus = useCallback(
    () => dispatch({ type: 'select', id: null }),
    [],
  );
  const stylePlace = useCallback(
    (id: string, style: PlaceStyle) =>
      dispatch({ type: 'place-style', id, style }),
    [],
  );
  const editPlace = useCallback(
    (place: Place) => {
      setPlaceIntent('find');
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
      dispatch({ type: 'select', id });
      setPlaceIntent('list');
      navigate('map');
      askMap('focus', id);
    },
    [navigate, askMap],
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
            'warning',
          );
      })
      .finally(() => {
        if (!abort.signal.aborted) setConfigReady(true);
      });
    return () => abort.abort();
  }, [setMessage]);
  // A tab that was open before another tab changed the map must not save its old
  // copy over the newer one: that brought deleted groups back.
  const seenStorage = useRef(snapshot.original);
  useEffect(() => {
    const adopt = () => {
      let raw: string | null;
      try {
        raw = localStorage.getItem(STORAGE_KEY);
      } catch {
        return;
      }
      if (raw === null || raw === seenStorage.current) return;
      seenStorage.current = raw;
      const incoming = restoreWorkspace(raw, { repair: true });
      const current = committedWorkspace.current;
      if (
        incoming.warning ||
        sharedContent(incoming.workspace) === sharedContent(current)
      )
        return;
      dispatch({
        type: 'replace',
        workspace: {
          ...incoming.workspace,
          camera: current.camera,
          selectedId: incoming.workspace.places.some(
            (p) => p.id === current.selectedId,
          )
            ? current.selectedId
            : null,
        },
      });
      setMessage('Map updated from another GeoLens tab.');
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) adopt();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') adopt();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', adopt); // Restored from the back cache.
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', adopt);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [setMessage]);
  useEffect(() => {
    // Save committed state immediately: a debounce can lose points on fast reload/navigation.
    try {
      const raw = JSON.stringify(workspace);
      if (raw.length > 8_000_000) throw new Error('Storage size');
      const previous = localStorage.getItem(STORAGE_KEY);
      const backup = `${STORAGE_KEY}.${snapshot.repaired ? 'repair' : 'invalid'}-backup`;
      if (
        snapshot.warning &&
        snapshot.original &&
        localStorage.getItem(backup) === null
      )
        localStorage.setItem(backup, snapshot.original);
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
      seenStorage.current = raw;
    } catch {
      queueMicrotask(() =>
        setStorageWarning(
          'Workspace could not be saved. Keep this page open; browser storage may be full or blocked.',
        ),
      );
    }
  }, [workspace, snapshot]);
  useEffect(() => {
    const open = () => {
      const { hash } = location;
      if (!hash.startsWith('#share=')) return;
      // Take the map out of the address bar so a later copy is not accidental.
      history.replaceState(null, '', '#map');
      import('./features/share/shareLink')
        .then(({ readShareLink }) => readShareLink(hash))
        .then((shared) => setReceived(shared))
        .catch((error: unknown) =>
          setMessage(
            error instanceof Error
              ? error.message
              : 'The shared map could not be opened.',
            'warning',
          ),
        );
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [setMessage]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        setPinMode(false);
        setExpanded(false);
        dispatch({ type: 'select', id: null });
      }
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);

  useEffect(() => {
    if (!notice || notice.kind === 'warning') return;
    const timer = setTimeout(
      () =>
        setNotice((current) => (current?.id === notice.id ? null : current)),
      1800,
    );
    return () => clearTimeout(timer);
  }, [notice]);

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

  const inspectingTrain = !!workspace.railwayLayers?.some(
    (layer) => layer.id === railLayerId,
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
      setMessage(
        'Location is unavailable. Add coordinates instead.',
        'warning',
      );
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        setTab('coordinates');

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
          'warning',
        );
      },
      { timeout: 10000, maximumAge: 60000, enableHighAccuracy: false },
    );
  }
  function openPlaceSearch() {
    setPlaceIntent('find');
    setTab('search');
    setEditing(null);
    setPinMode(false);
    setCollapsed(false);
    setPanelRequest((n) => n + 1);
    navigate('new');
  }
  function railwayControls(managementOnly = false) {
    return (
      <Suspense fallback={<p role="status">Loading railway controls…</p>}>
        <RailwayPanel
          selectedLayerId={railLayerId}
          onSelectLayer={(id) => {
            setRailLayerId(id);
            setRailReturn(false);
          }}
          onReturn={
            railReturn
              ? () => {
                  setRailReturn(false);
                  navigate('trains');
                }
              : undefined
          }
          onManage={() => {
            setRailReturn(true);
            setLayerKind('trains');
            navigate('layers');
          }}
          geocode={geocoder}
          active={destination === 'trains'}
          managementOnly={managementOnly}
          workspace={workspace}
          onChange={replace}
          services={railwayServices}
          onRealService={acceptRealService}
          onPreview={(match) => {
            setRailPreview(match);
            if (match) setLayerKind('trains');
            if (match) {
              const layer = addTrainLayer(
                { ...workspace, railwayLayers: [] },
                match,
                'preview',
              ).railwayLayers![0];
              const extent = trainMetrics(layer, [match.service])?.extent;
              if (extent)
                setRequest((r) => ({
                  type: 'bounds',
                  bounds: extent.bounds,
                  token: r.token + 1,
                }));
            }
          }}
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
    );
  }
  const editor = (
    <>
      {!!workspace.groups?.length && (
        <label className="search-kind">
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
      )}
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
          draft={searchDraft}
          onDraftChange={(change) =>
            setSearchDraft((old) => ({ ...old, ...change }))
          }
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
  );
  const placeColors = useMemo(
    () =>
      markerGroupView({
        places: workspace.places,
        groups: workspace.groups,
        settings: workspace.settings,
      }).colors,
    [workspace.places, workspace.groups, workspace.settings],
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
  const geometryControl = (
    <label className="map-geometry-control">
      Ungrouped geometry
      <select
        aria-label="Ungrouped visualization mode"
        value={workspace.settings.mode}
        onChange={(event) => {
          setCreationToken((n) => n + 1);
          dispatch({
            type: 'settings',
            settings: { mode: event.target.value as Mode },
          });
        }}
      >
        {modes.map((mode) => (
          <option key={mode.id} value={mode.id}>
            {mode.label}
          </option>
        ))}
      </select>
    </label>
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
          <div
            className={bulkEnabled ? 'place-tools selecting' : 'place-tools'}
          >
            <label className="sort-label">
              <span>Arrange by</span>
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
              onNotice={setMessage}
              workspace={workspace}
              selectedIds={bulkIds.filter((id) =>
                workspace.places.some((p) => p.id === id),
              )}
              enabled={bulkEnabled}
              onEnabled={() => {
                setBulkEnabled((v) => !v);
                setBulkIds([]);
              }}
              onSelectAll={() => {
                setBulkEnabled(true);
                setBulkIds(workspace.places.map((p) => p.id));
              }}
              onClear={() => setBulkIds([])}
              onChange={replace}
            />
            {workspace.selectedId && (
              <button className="text-button" onClick={clearFocus}>
                Clear place focus
              </button>
            )}
          </div>
          <PlaceList
            places={workspace.places}
            selectedId={workspace.selectedId}
            color={workspace.settings.markerColor}
            colors={placeColors}
            onStyle={stylePlace}
            bulkIds={bulkIds}
            membershipNames={membershipNames}
            groups={workspace.groups}
            onAssign={assignPlace}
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
        onSave={() => libraryControl.current?.save()}
        destination={destination}
        navigate={(next) => {
          if (next === 'new') setPlaceIntent('find');
          navigate(next);
        }}
        theme={appTheme}
        placeCount={workspace.places.length}
        collapsed={collapsed}
        onCollapse={() => setCollapsed((v) => !v)}
        expanded={expanded}
        onExpand={() => setExpanded((v) => !v)}
        panelRequest={panelRequest}
        map={
          <>
            <MapToolbar>
              <label className="basemap-control">
                <span className="sr-only">Map basemap</span>
                <select
                  aria-label="Map basemap"
                  value={
                    detailedBasemap
                      ? detailedBasemap
                      : workspace.settings.theme === 'grid'
                        ? 'atlas'
                        : 'street'
                  }
                  onChange={(e) => chooseBasemap(e.target.value)}
                >
                  <option value="atlas">Atlas · local</option>
                  <option value="street">Streets · OSM</option>
                  <option value="detail">Muted · OpenFreeMap</option>
                  <option value="liberty">Detailed · OpenFreeMap</option>
                  <option value="bright">Bright · OpenFreeMap</option>
                </select>
              </label>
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
                  <details className="map-menu">
                    <summary>Map actions</summary>
                    <div
                      onClick={(event) => {
                        if ((event.target as HTMLElement).closest('button'))
                          event.currentTarget.parentElement?.removeAttribute(
                            'open',
                          );
                      }}
                    >
                      {geometryControl}
                      <button
                        className="secondary"
                        onClick={() => navigate('measure')}
                      >
                        Measure geography
                      </button>
                      <button
                        className="secondary"
                        onClick={() => askMap('fit')}
                        disabled={!mapWorkspace.places.length}
                      >
                        Fit places
                      </button>
                      <button className="secondary" onClick={openPlaceSearch}>
                        Search places
                      </button>
                      <button
                        className="secondary"
                        disabled={!configReady}
                        onClick={() => setSharing(true)}
                      >
                        Export or share
                      </button>
                      <button
                        className="secondary"
                        onClick={() => askMap('reset')}
                      >
                        India view
                      </button>
                      {workspace.groups?.length ||
                      workspace.railwayLayers?.length ? (
                        <button
                          className="secondary"
                          onClick={() => askMap('layers')}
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
                        {expanded ? 'Restore workspace' : 'Expand map'}
                      </button>
                    </div>
                  </details>
                </div>
              </div>
              <MapLegend
                workspace={workspace}
                services={railwayServices}
                onChange={replace}
              />
            </MapToolbar>
            <div
              className={`map-wrap ${creationToken > 0 && workspace.places.length <= 50 ? (creationToken % 2 ? 'path-build-a' : 'path-build-b') : ''}`}
            >
              {configReady ? (
                <MapView
                  appTheme={appTheme}
                  workspace={mapWorkspace}
                  railwayServices={railwayServices}
                  railwayPreview={destination === 'trains' ? railPreview : null}
                  detailedBasemap={detailedBasemap}
                  onCapture={setCapture}
                  selectedRailStationId={railStationId}
                  onRailStationSelect={selectRailStation}
                  creationToken={creationToken}
                  tileUrl={config.tileUrl}
                  pinMode={pinMode}
                  request={request}
                  onSelect={select}
                  onClearFocus={clearFocus}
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
        <div hidden={destination !== 'new' && destination !== 'map'}>
          <>
            <div className="entry-tabs" role="group" aria-label="Places task">
              <button
                aria-pressed={placeIntent === 'find'}
                onClick={() => setPlaceIntent('find')}
              >
                Find places
              </button>
              <button
                aria-pressed={placeIntent === 'list'}
                onClick={() => setPlaceIntent('list')}
              >
                On this map ({workspace.places.length})
              </button>
            </div>
            <div hidden={placeIntent !== 'find'}>
              {editor}
              {!workspace.places.length && (
                <button
                  className="text-button"
                  onClick={() => {
                    loadExample();
                    setPlaceIntent('list');
                  }}
                >
                  Try five Indian cities
                </button>
              )}
            </div>
            <div hidden={placeIntent !== 'list'}>{placeList}</div>
          </>
        </div>
        <div hidden={destination !== 'trains'}>{railwayControls()}</div>
        <div hidden={destination !== 'measure'}>
          <MeasurePanel workspace={workspace} units={preferences.units}>
            {(scopePoints) => (
              <SpatialTools
                places={scopePoints}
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
            )}
          </MeasurePanel>
        </div>
        {destination === 'settings' && (
          <>
            <label>
              App theme
              <select
                aria-label="App theme"
                value={preferences.theme}
                onChange={(e) =>
                  setPreferences((p) => ({
                    ...p,
                    theme: e.target.value as ThemeChoice,
                  }))
                }
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">Use device theme</option>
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
        {destination === 'layers' && (
          <>
            <div className="entry-tabs" role="group" aria-label="Layer type">
              {(['groups', 'trains', 'boundaries'] as const).map((kind) => (
                <button
                  key={kind}
                  aria-pressed={layerKind === kind}
                  onClick={() => setLayerKind(kind)}
                >
                  {kind === 'groups'
                    ? 'Groups'
                    : kind === 'trains'
                      ? 'Trains'
                      : 'Boundaries'}
                </button>
              ))}
            </div>
            <div hidden={layerKind !== 'groups'}>{groupControls}</div>
            <section className="train-layers" hidden={layerKind !== 'trains'}>
              {!inspectingTrain && (
                <div className="section-heading">
                  <h2>
                    Train layers{' '}
                    <span className="count">
                      {workspace.railwayLayers?.length ?? 0}
                    </span>
                  </h2>
                  <button
                    className="secondary"
                    onClick={() => navigate('trains')}
                  >
                    Search trains
                  </button>
                </div>
              )}
              <div className="appearance-body">
                {railwayControls(true)}
                {!workspace.railwayLayers?.length && (
                  <p className="hint">
                    No train layers. Add a journey from search. L2 connections
                    are schematic, never railway tracks.
                  </p>
                )}
              </div>
            </section>
            <div hidden={layerKind !== 'boundaries'}>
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
            </div>
          </>
        )}
        <div hidden={destination !== 'saved'}>
          <WorkspacePanel
            active={destination === 'saved'}
            saveControl={libraryControl}
            onNotice={setMessage}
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
        </div>
      </ExplorerShell>
      <div className="announcements" aria-live="polite" aria-atomic="true">
        {message && <span>{message}</span>}
        {message && (
          <button
            aria-label="Dismiss notification"
            onClick={() => setMessage('')}
          >
            ×
          </button>
        )}
      </div>
      {sharing && (
        <Suspense fallback={null}>
          <ShareDialog
            workspace={workspace}
            services={realServices}
            capture={() =>
              captureRef.current?.() ??
              Promise.reject(new Error('The map is not available.'))
            }
            onUseAtlas={() => chooseBasemap('atlas')}
            onClose={() => setSharing(false)}
          />
        </Suspense>
      )}
      {received && (
        <SharedMapDialog
          name={received.name}
          workspace={received.workspace}
          onCancel={() => setReceived(null)}
          onOpen={() => {
            if (
              libraryControl.current?.openShared(
                received.name,
                received.workspace,
              )
            )
              setMessage('Shared map opened. Your earlier map is in Maps.');
            else
              setMessage(
                'The shared map could not be saved on this device. Your current map is unchanged.',
                'warning',
              );
            setReceived(null);
          }}
        />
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

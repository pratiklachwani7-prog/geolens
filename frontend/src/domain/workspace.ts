import type {
  Camera,
  ExplorationSettings,
  Place,
  Settings,
  Workspace,
  WorkspaceGroup,
  RailwayLayer,
  PlaceStyle,
  StationStyle,
} from './types';

/** Dark data colors use a white edge/text; shapes and labels carry identity too. */
export const DATA_COLORS = [
  '#2b3a9e',
  '#147d70',
  '#7755bb',
  '#a56413',
  '#2677a6',
  '#ad394b',
  '#6d5d20',
  '#565c70',
];
export type ColorUse = 'place' | 'group' | 'train';
/**
 * Two groups (or two trains) must be told apart first, so a color unused by the
 * same kind wins. The color used least on the whole map breaks a tie.
 */
export function createColorAllocator(
  w: Workspace,
  use: ColorUse = 'place',
): () => string {
  const colors: Record<ColorUse, string[]> = {
    place: w.places.map((p) => p.style?.color ?? w.settings.markerColor),
    group: (w.groups ?? []).map((g) => g.color),
    train: (w.railwayLayers ?? []).map((l) => l.color),
  };
  const count = (list: string[]) =>
    DATA_COLORS.map(
      (color) => list.filter((c) => c.toLowerCase() === color).length,
    );
  const same = count(colors[use]);
  const all = count(Object.values(colors).flat());
  return () => {
    let best = 0;
    for (let i = 1; i < DATA_COLORS.length; i++)
      if (
        same[i] < same[best] ||
        (same[i] === same[best] && all[i] < all[best])
      )
        best = i;
    same[best]++;
    all[best]++;
    return DATA_COLORS[best];
  };
}
export function nextDataColor(w: Workspace, use: ColorUse = 'place'): string {
  return createColorAllocator(w, use)();
}
export function validPlaceStyle(s: unknown): s is PlaceStyle {
  return (
    object(s) &&
    typeof s.color === 'string' &&
    /^#[0-9a-f]{6}$/i.test(s.color) &&
    (s.shape === undefined ||
      ['pin', 'circle', 'square', 'diamond'].includes(String(s.shape))) &&
    (s.size === undefined || finite(s.size, 20, 48)) &&
    (s.labels === undefined || typeof s.labels === 'boolean') &&
    (s.label === undefined || text(s.label, 80))
  );
}
function copyPlaceStyle(s: PlaceStyle): PlaceStyle {
  return {
    color: s.color,
    ...(s.shape !== undefined ? { shape: s.shape } : {}),
    ...(s.size !== undefined ? { size: s.size } : {}),
    ...(s.labels !== undefined ? { labels: s.labels } : {}),
    ...(s.label !== undefined ? { label: s.label } : {}),
  };
}

export const STORAGE_KEY = 'geolens.workspace.v1';
export const defaultSettings = (): Settings => ({
  mode: 'markers',
  markers: true,
  labels: true,
  boundaries: true,
  fill: true,
  markerColor: '#141b4d',
  lineColor: '#2b3a9e',
  lineWidth: 5,
  theme: 'standard',
});
export const initialWorkspace = (): Workspace => ({
  version: 1,
  places: [],
  selectedId: null,
  settings: defaultSettings(),
  camera: { lat: 22.5, lon: 79, zoom: 5 },
});
export type Action =
  | { type: 'replace'; workspace: Workspace }
  | { type: 'add'; place: Place; groupId?: string }
  | { type: 'remove'; id: string }
  | { type: 'select'; id: string | null }
  | { type: 'toggle-focus'; id: string }
  | { type: 'place-style'; id: string; style: PlaceStyle }
  | { type: 'move'; id: string; delta: number }
  | { type: 'order'; places: Place[] }
  | { type: 'edit'; id: string; name: string; lat: number; lon: number }
  | { type: 'settings'; settings: Partial<Settings> }
  | { type: 'camera'; camera: Camera }
  | { type: 'clear' }
  | { type: 'reset' };

export function isDuplicate(places: Place[], candidate: Place): boolean {
  return places.some(
    (p) =>
      p.id === candidate.id ||
      (Math.abs(p.lat - candidate.lat) < 1e-7 &&
        (Math.min(
          Math.abs(p.lon - candidate.lon) % 360,
          360 - (Math.abs(p.lon - candidate.lon) % 360),
        ) < 1e-7 ||
          Math.abs(p.lat) === 90)),
  );
}

export function transition(w: Workspace, action: Action): Workspace {
  switch (action.type) {
    case 'replace': {
      const restored = restoreWorkspace(JSON.stringify(action.workspace));
      return restored.warning ? w : restored.workspace;
    }
    case 'add': {
      if (!validPlace(action.place) || isDuplicate(w.places, action.place))
        return w;
      if (action.groupId && !w.groups?.some((g) => g.id === action.groupId))
        return w;
      const sequence = w.places.reduce(
        (n, p) => Math.max(n, p.sequence + 1),
        0,
      );
      return {
        ...w,
        places: [
          ...w.places,
          {
            ...action.place,
            sequence,
            style: action.place.style
              ? copyPlaceStyle(action.place.style)
              : { color: nextDataColor(w) },
            ...(action.groupId ? { groupId: action.groupId } : {}),
          },
        ],
        selectedId: action.place.id,
        ...(action.groupId
          ? {
              groupSchemaVersion: 2 as const,
              groups: w.groups?.map((g) =>
                g.id === action.groupId
                  ? {
                      ...g,
                      pointIds: [
                        ...(g.pointIds ??
                          w.places
                            .filter((p) => p.groupId === g.id)
                            .map((p) => p.id)),
                        action.place.id,
                      ],
                    }
                  : g,
              ),
            }
          : {}),
      };
    }
    case 'remove': {
      const places = w.places.filter((p) => p.id !== action.id);
      return {
        ...w,
        places,
        ...(w.groups
          ? {
              groups: w.groups.map((g) =>
                g.pointIds
                  ? {
                      ...g,
                      pointIds: g.pointIds.filter((id) => id !== action.id),
                    }
                  : g,
              ),
            }
          : {}),
        ...(w.groupRecovery
          ? {
              groupRecovery: {
                ...w.groupRecovery,
                pointIds: w.groupRecovery.pointIds?.filter(
                  (id) => id !== action.id,
                ),
              },
            }
          : {}),
        selectedId: w.selectedId === action.id ? null : w.selectedId,
      };
    }
    case 'select':
      return action.id === null || w.places.some((p) => p.id === action.id)
        ? { ...w, selectedId: action.id }
        : w;
    case 'toggle-focus':
      return w.places.some((p) => p.id === action.id)
        ? { ...w, selectedId: w.selectedId === action.id ? null : action.id }
        : w;
    case 'place-style':
      return validPlaceStyle(action.style)
        ? {
            ...w,
            places: w.places.map((p) =>
              p.id === action.id
                ? { ...p, style: copyPlaceStyle(action.style) }
                : p,
            ),
          }
        : w;
    case 'move': {
      const places = [...w.places],
        i = places.findIndex((p) => p.id === action.id),
        j = i + action.delta;
      if (i < 0 || j < 0 || j >= places.length) return w;
      [places[i], places[j]] = [places[j], places[i]];
      return { ...w, places };
    }
    case 'order':
      return { ...w, places: action.places };
    case 'edit': {
      const old = w.places.find((p) => p.id === action.id);
      if (!old?.custom) return w;
      const edited = {
        ...old,
        name: action.name.trim(),
        lat: action.lat,
        lon: action.lon,
      };
      if (
        !validPlace(edited) ||
        isDuplicate(
          w.places.filter((p) => p.id !== old.id),
          edited,
        )
      )
        return w;
      return {
        ...w,
        places: w.places.map((p) => (p.id === old.id ? edited : p)),
      };
    }
    case 'settings':
      return { ...w, settings: { ...w.settings, ...action.settings } };
    case 'camera':
      return { ...w, camera: action.camera };
    case 'clear':
      return {
        ...w,
        places: [],
        selectedId: null,
        ...(w.groups
          ? { groups: w.groups.map((g) => ({ ...g, pointIds: [] })) }
          : {}),
        ...(w.groupRecovery
          ? { groupRecovery: { ...w.groupRecovery, pointIds: [] } }
          : {}),
      };
    case 'reset':
      return initialWorkspace();
  }
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function finite(n: unknown, min: number, max: number): n is number {
  return typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
}
function text(s: unknown, max: number): s is string {
  return typeof s === 'string' && s.length <= max;
}
export function validPlace(p: unknown): p is Place {
  return (
    object(p) &&
    text(p.id, 200) &&
    p.id.length > 0 &&
    text(p.name, 500) &&
    p.name.trim().length > 0 &&
    text(p.kind, 100) &&
    text(p.admin, 1500) &&
    text(p.countryCode, 3) &&
    typeof p.custom === 'boolean' &&
    finite(p.lat, -90, 90) &&
    finite(p.lon, -180, 180) &&
    finite(p.sequence, 0, Number.MAX_SAFE_INTEGER) &&
    Number.isInteger(p.sequence) &&
    (p.groupId === undefined ||
      (text(p.groupId, 200) && p.groupId.length > 0)) &&
    (p.style === undefined || validPlaceStyle(p.style))
  );
}

/**
 * Removes references to places or groups that no longer exist. Places, groups,
 * coordinates and styles are never changed, so anything else that is wrong
 * still fails validation. Returns how many references were dropped.
 */
function repairReferences(w: Record<string, unknown>): number {
  if (!Array.isArray(w.places) || !w.places.every(object)) return 0;
  let dropped = 0;
  const places = new Set(w.places.map((p) => p.id));
  const prune = (group: unknown) => {
    if (!object(group) || !Array.isArray(group.pointIds)) return;
    const kept = [...new Set(group.pointIds)].filter((id) => places.has(id));
    dropped += group.pointIds.length - kept.length;
    group.pointIds = kept;
  };
  if (Array.isArray(w.groups)) w.groups.forEach(prune);
  prune(w.groupRecovery);
  const groups = new Set(
    Array.isArray(w.groups) ? w.groups.filter(object).map((g) => g.id) : [],
  );
  for (const place of w.places)
    if (place.groupId !== undefined && !groups.has(place.groupId)) {
      delete place.groupId;
      dropped++;
    }
  if (w.selectedId !== null && !places.has(w.selectedId)) {
    w.selectedId = null;
    dropped++;
  }
  return dropped;
}

/** `repair` is for this device's own saved maps; imported files stay strict. */
export function restoreWorkspace(
  raw: string | null,
  { repair = false }: { repair?: boolean } = {},
): {
  workspace: Workspace;
  warning: string;
  repaired: number;
} {
  let repaired = 0;
  if (raw === null)
    return { workspace: initialWorkspace(), warning: '', repaired };
  try {
    if (raw.length > 8_000_000)
      throw new Error('This map is too large to save');
    const w: unknown = JSON.parse(raw);
    if (repair && object(w)) repaired = repairReferences(w);
    if (
      !object(w) ||
      w.version !== 1 ||
      !Array.isArray(w.places) ||
      !w.places.every(validPlace)
    )
      throw new Error('Invalid locations/version');
    const ids = new Set(w.places.map((p) => p.id));
    if (
      ids.size !== w.places.length ||
      !(
        w.selectedId === null ||
        (typeof w.selectedId === 'string' && ids.has(w.selectedId))
      )
    )
      throw new Error('Invalid selection/duplicate IDs');
    const s = w.settings,
      c = w.camera;
    if (
      !object(s) ||
      !['markers', 'path', 'shape', 'all', 'hull'].includes(String(s.mode)) ||
      !['standard', 'grid'].includes(String(s.theme)) ||
      !['markers', 'labels', 'boundaries', 'fill'].every(
        (k) => typeof s[k] === 'boolean',
      ) ||
      !['markerColor', 'lineColor'].every(
        (k) =>
          typeof s[k] === 'string' && /^#[0-9a-f]{6}$/i.test(s[k] as string),
      ) ||
      !finite(s.lineWidth, 1, 8) ||
      (s.railwayStations !== undefined &&
        typeof s.railwayStations !== 'boolean')
    )
      throw new Error('Invalid settings');
    if (
      !object(c) ||
      !finite(c.lat, -90, 90) ||
      !finite(c.lon, -180, 180) ||
      !finite(c.zoom, 2, 19)
    )
      throw new Error('Invalid camera');
    let groups: WorkspaceGroup[] | undefined;
    if (w.railwaySchemaVersion !== undefined && w.railwaySchemaVersion !== 1)
      throw new Error('Unsupported railway state schema');
    const railwayLayers =
      w.railwayLayers !== undefined
        ? parseRailwayLayers(w.railwayLayers)
        : undefined;
    if (w.groupSchemaVersion !== undefined && w.groupSchemaVersion !== 2)
      throw new Error('Unsupported group schema');
    if (w.groups !== undefined) {
      if (!Array.isArray(w.groups) || w.groups.length > 2000)
        throw new Error('Invalid groups');
      groups = w.groups.map((value: unknown) => {
        if (
          !object(value) ||
          !text(value.id, 200) ||
          !value.id ||
          !text(value.name, 80) ||
          !value.name.trim() ||
          typeof value.color !== 'string' ||
          !/^#[0-9a-f]{6}$/i.test(value.color) ||
          typeof value.visible !== 'boolean'
        )
          throw new Error('Invalid group');
        if (
          value.pointIds !== undefined &&
          (!Array.isArray(value.pointIds) ||
            value.pointIds.length > ids.size ||
            !value.pointIds.every(
              (id) => typeof id === 'string' && ids.has(id),
            ) ||
            new Set(value.pointIds).size !== value.pointIds.length)
        )
          throw new Error('Invalid ordered group membership');
        if (
          value.mode !== undefined &&
          !['markers', 'path', 'shape', 'all', 'hull'].includes(
            String(value.mode),
          )
        )
          throw new Error('Invalid group mode');
        if (
          value.lineStyle !== undefined &&
          !['solid', 'dashed'].includes(String(value.lineStyle))
        )
          throw new Error('Invalid group line style');
        if (value.lineWidth !== undefined && !finite(value.lineWidth, 1, 8))
          throw new Error('Invalid group line width');
        if (value.fillOpacity !== undefined && !finite(value.fillOpacity, 0, 1))
          throw new Error('Invalid group opacity');
        return {
          id: value.id,
          name: value.name,
          color: value.color,
          visible: value.visible,
          ...(value.pointIds !== undefined
            ? { pointIds: [...(value.pointIds as string[])] }
            : {}),
          ...(value.mode !== undefined
            ? { mode: value.mode as Settings['mode'] }
            : {}),
          ...(value.lineStyle !== undefined
            ? { lineStyle: value.lineStyle as 'solid' | 'dashed' }
            : {}),
          ...(value.lineWidth !== undefined
            ? { lineWidth: value.lineWidth as number }
            : {}),
          ...(value.fillOpacity !== undefined
            ? { fillOpacity: value.fillOpacity as number }
            : {}),
        };
      });
      if (new Set(groups.map((g) => g.id)).size !== groups.length)
        throw new Error('Duplicate group IDs');
    }
    const groupIds = new Set(groups?.map((g) => g.id) ?? []);
    let groupRecovery: WorkspaceGroup | undefined;
    if (w.groupRecovery !== undefined) {
      const { groupRecovery: ignored, ...rest } = w;
      void ignored;
      const recovery = restoreWorkspace(
        JSON.stringify({
          ...rest,
          groups: [w.groupRecovery],
          places: w.places.map((p) => ({ ...p, groupId: undefined })),
        }),
      );
      if (!recovery.warning) groupRecovery = recovery.workspace.groups![0];
      else if (repair)
        repaired++; // An unusable undo record must not cost the map.
      else throw new Error('Invalid group recovery');
    }
    if (
      w.places.some((p) => p.groupId !== undefined && !groupIds.has(p.groupId))
    )
      throw new Error('Unknown location group');
    let exploration: ExplorationSettings | undefined;
    if (w.exploration !== undefined) {
      const e = w.exploration;
      if (
        !object(e) ||
        !Array.isArray(e.boundaryIds) ||
        e.boundaryIds.length > 100 ||
        !e.boundaryIds.every((id) => text(id, 200) && id.length > 0) ||
        new Set(e.boundaryIds).size !== e.boundaryIds.length ||
        !object(e.boundaryStyle) ||
        !object(e.radius)
      )
        throw new Error('Invalid exploration settings');
      const b = e.boundaryStyle,
        r = e.radius;
      if (
        ![b.fillColor, b.outlineColor, r.color].every(
          (c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c),
        ) ||
        !finite(b.opacity, 0, 1) ||
        !finite(b.weight, 1, 8) ||
        (b.visible !== undefined && typeof b.visible !== 'boolean') ||
        !finite(r.km, 0.1, 20000) ||
        typeof r.visible !== 'boolean' ||
        !(
          r.centerId === null ||
          (text(r.centerId, 200) && r.centerId.length > 0)
        )
      )
        throw new Error('Invalid exploration styling/radius');
      exploration = {
        boundaryIds: e.boundaryIds as string[],
        boundaryStyle: {
          ...(b.visible !== undefined ? { visible: b.visible as boolean } : {}),
          fillColor: b.fillColor as string,
          outlineColor: b.outlineColor as string,
          opacity: b.opacity,
          weight: b.weight,
        },
        radius: {
          centerId: r.centerId as string | null,
          km: r.km,
          visible: r.visible,
          color: r.color as string,
        },
      };
    }
    // Reconstruct known fields; ignore untrusted extra keys instead of propagating them.
    return {
      workspace: {
        version: 1,
        places: w.places.map((p) => ({
          id: p.id,
          name: p.name,
          lat: p.lat,
          lon: p.lon,
          kind: p.kind,
          admin: p.admin,
          countryCode: p.countryCode,
          custom: p.custom,
          sequence: p.sequence,
          ...(p.groupId !== undefined ? { groupId: p.groupId } : {}),
          ...(p.style !== undefined ? { style: copyPlaceStyle(p.style) } : {}),
        })),
        selectedId: w.selectedId as string | null,
        settings: {
          mode: s.mode as Settings['mode'],
          theme: s.theme as Settings['theme'],
          markers: s.markers as boolean,
          ...(typeof s.railwayStations === 'boolean'
            ? { railwayStations: s.railwayStations }
            : {}),
          labels: s.labels as boolean,
          boundaries: s.boundaries as boolean,
          fill: s.fill as boolean,
          markerColor: s.markerColor as string,
          lineColor: s.lineColor as string,
          lineWidth: s.lineWidth,
        },
        camera: { lat: c.lat, lon: c.lon, zoom: c.zoom },
        ...(groups !== undefined ? { groups } : {}),
        ...(w.groupSchemaVersion === 2
          ? { groupSchemaVersion: 2 as const }
          : {}),
        ...(groupRecovery ? { groupRecovery } : {}),
        ...(railwayLayers
          ? { railwaySchemaVersion: 1 as const, railwayLayers }
          : {}),
        ...(exploration !== undefined ? { exploration } : {}),
      },
      warning: '',
      repaired,
    };
  } catch {
    return {
      workspace: initialWorkspace(),
      warning:
        'The saved map is invalid or incompatible. A new map was opened.',
      repaired: 0,
    };
  }
}

export function parseRailwayLayers(value: unknown): RailwayLayer[] {
  if (!Array.isArray(value) || value.length > 100)
    throw new Error('Railway layer budget is100layers.');
  const ids = new Set<string>();
  let stops = 0;
  return value.map((raw) => {
    if (
      !object(raw) ||
      !text(raw.id, 200) ||
      !raw.id ||
      ids.has(raw.id) ||
      !text(raw.providerId, 200) ||
      !raw.providerId ||
      !text(raw.catalogVersion, 200) ||
      !raw.catalogVersion ||
      !text(raw.serviceId, 200) ||
      !raw.serviceId ||
      !finite(raw.fromSequence, 1, 1000) ||
      !finite(raw.toSequence, 1, 1000) ||
      !Number.isInteger(raw.fromSequence) ||
      !Number.isInteger(raw.toSequence) ||
      raw.toSequence <= raw.fromSequence ||
      typeof raw.color !== 'string' ||
      !/^#[0-9a-f]{6}$/i.test(raw.color) ||
      typeof raw.visible !== 'boolean' ||
      (raw.accuracyLevel !== 1 && raw.accuracyLevel !== 2)
    )
      throw new Error('Invalid railway layer reference/style.');
    ids.add(raw.id);
    let routeStyle: RailwayLayer['routeStyle'];
    let stationStyle: StationStyle | undefined;
    if (raw.stationStyle !== undefined) {
      const style = raw.stationStyle;
      if (
        !object(style) ||
        !['auto', 'all', 'terminals'].includes(String(style.visibility)) ||
        !['auto', 'all', 'none'].includes(String(style.labels))
      )
        throw new Error('Invalid station visibility or labels.');
      const symbol = (value: unknown) => {
        if (
          !object(value) ||
          !['circle', 'square', 'diamond', 'ring'].includes(
            String(value.shape),
          ) ||
          !finite(value.size, 6, 36) ||
          (value.color !== undefined &&
            (typeof value.color !== 'string' ||
              !/^#[0-9a-f]{6}$/i.test(value.color)))
        )
          throw new Error('Invalid station symbol style.');
        return {
          shape: value.shape as StationStyle['terminal']['shape'],
          size: value.size,
          ...(typeof value.color === 'string' ? { color: value.color } : {}),
        };
      };
      stationStyle = {
        visibility: style.visibility as StationStyle['visibility'],
        labels: style.labels as StationStyle['labels'],
        terminal: symbol(style.terminal),
        intermediate: symbol(style.intermediate),
        shared: symbol(style.shared),
      };
    }
    if (raw.routeStyle !== undefined) {
      const style = raw.routeStyle;
      if (
        !object(style) ||
        !['solid', 'dashed', 'dotted', 'dash-dot'].includes(
          String(style.pattern),
        ) ||
        !finite(style.width, 1, 10) ||
        !finite(style.opacity, 0.15, 1) ||
        typeof style.casing !== 'boolean'
      )
        throw new Error('Invalid railway route style.');
      routeStyle = {
        pattern: style.pattern as NonNullable<
          RailwayLayer['routeStyle']
        >['pattern'],
        width: style.width,
        opacity: style.opacity,
        casing: style.casing,
      };
    }
    if (
      raw.retrievedAt !== undefined &&
      (typeof raw.retrievedAt !== 'string' ||
        raw.retrievedAt.length > 40 ||
        !Number.isFinite(Date.parse(raw.retrievedAt)) ||
        new Date(raw.retrievedAt).toISOString() !== raw.retrievedAt)
    )
      throw new Error('Invalid railway retrieval timestamp.');
    if (
      raw.journeyDate !== undefined &&
      (typeof raw.journeyDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(raw.journeyDate) ||
        !Number.isFinite(Date.parse(raw.journeyDate + 'T00:00:00Z')) ||
        new Date(raw.journeyDate + 'T00:00:00Z').toISOString().slice(0, 10) !==
          raw.journeyDate)
    )
      throw new Error('Invalid railway journey date.');
    for (const label of [raw.trainNumber, raw.trainName])
      if (label !== undefined && (!text(label, 200) || !label))
        throw new Error('Invalid saved train name or number.');
    stops += raw.toSequence - raw.fromSequence + 1;
    if (stops > 10000)
      throw new Error('Railway selections exceed10,000stop budget.');
    return {
      id: raw.id,
      providerId: raw.providerId,
      catalogVersion: raw.catalogVersion,
      serviceId: raw.serviceId,
      fromSequence: raw.fromSequence,
      toSequence: raw.toSequence,
      color: raw.color,
      visible: raw.visible,
      accuracyLevel: raw.accuracyLevel,
      ...(routeStyle ? { routeStyle } : {}),
      ...(stationStyle ? { stationStyle } : {}),
      ...(typeof raw.journeyDate === 'string'
        ? { journeyDate: raw.journeyDate }
        : {}),
      ...(typeof raw.retrievedAt === 'string'
        ? { retrievedAt: raw.retrievedAt }
        : {}),
      ...(typeof raw.trainNumber === 'string'
        ? { trainNumber: raw.trainNumber }
        : {}),
      ...(typeof raw.trainName === 'string'
        ? { trainName: raw.trainName }
        : {}),
    };
  });
}

/** Newlines preserve address commas unless the user explicitly chooses comma splitting. */
export function parseBulk(value: string, splitCommas: boolean): string[] {
  return value
    .split(splitCommas ? /[\n,]+/ : /\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

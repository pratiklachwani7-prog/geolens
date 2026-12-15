import type { Camera, Place, Settings, Workspace } from './types';

export const STORAGE_KEY = 'geolens.workspace.v1';
export const defaultSettings = (): Settings => ({
  mode: 'markers',
  markers: true,
  labels: true,
  boundaries: true,
  fill: true,
  markerColor: '#147d70',
  lineColor: '#147d70',
  lineWidth: 3,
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
  | { type: 'add'; place: Place }
  | { type: 'remove'; id: string }
  | { type: 'select'; id: string }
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
    case 'add': {
      if (!validPlace(action.place) || isDuplicate(w.places, action.place))
        return w;
      const sequence = w.places.reduce(
        (n, p) => Math.max(n, p.sequence + 1),
        0,
      );
      return {
        ...w,
        places: [...w.places, { ...action.place, sequence }],
        selectedId: action.place.id,
      };
    }
    case 'remove': {
      const places = w.places.filter((p) => p.id !== action.id);
      return {
        ...w,
        places,
        selectedId:
          w.selectedId === action.id ? (places[0]?.id ?? null) : w.selectedId,
      };
    }
    case 'select':
      return w.places.some((p) => p.id === action.id)
        ? { ...w, selectedId: action.id }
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
      return { ...w, places: [], selectedId: null };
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
    Number.isInteger(p.sequence)
  );
}

export function restoreWorkspace(raw: string | null): {
  workspace: Workspace;
  warning: string;
} {
  if (raw === null) return { workspace: initialWorkspace(), warning: '' };
  try {
    if (raw.length > 8_000_000)
      throw new Error('Workspace exceeds safe storage size');
    const w: unknown = JSON.parse(raw);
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
      !finite(s.lineWidth, 1, 8)
    )
      throw new Error('Invalid settings');
    if (
      !object(c) ||
      !finite(c.lat, -90, 90) ||
      !finite(c.lon, -180, 180) ||
      !finite(c.zoom, 2, 19)
    )
      throw new Error('Invalid camera');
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
        })),
        selectedId: w.selectedId as string | null,
        settings: {
          mode: s.mode as Settings['mode'],
          theme: s.theme as Settings['theme'],
          markers: s.markers as boolean,
          labels: s.labels as boolean,
          boundaries: s.boundaries as boolean,
          fill: s.fill as boolean,
          markerColor: s.markerColor as string,
          lineColor: s.lineColor as string,
          lineWidth: s.lineWidth,
        },
        camera: { lat: c.lat, lon: c.lon, zoom: c.zoom },
      },
      warning: '',
    };
  } catch {
    return {
      workspace: initialWorkspace(),
      warning:
        'Saved workspace is invalid or incompatible. A fresh workspace was opened.',
    };
  }
}

/** Newlines preserve address commas unless the user explicitly chooses comma splitting. */
export function parseBulk(value: string, splitCommas: boolean): string[] {
  return value
    .split(splitCommas ? /[\n,]+/ : /\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

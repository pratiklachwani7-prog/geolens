export type Point = { lat: number; lon: number };
export type PlaceStyle = {
  color: string;
  shape?: 'pin' | 'circle' | 'square' | 'diamond';
  size?: number;
  labels?: boolean;
  label?: string;
};
export type Place = Point & {
  id: string;
  name: string;
  kind: string;
  admin: string;
  countryCode: string;
  custom: boolean;
  sequence: number;
  groupId?: string;
  style?: PlaceStyle;
};
export type Mode = 'markers' | 'path' | 'shape' | 'all' | 'hull';
export type SortOrder =
  'custom' | 'original' | 'north' | 'south' | 'east' | 'west';
export type Settings = {
  mode: Mode;
  markers: boolean;
  railwayStations?: boolean;
  labels: boolean;
  boundaries: boolean;
  fill: boolean;
  markerColor: string;
  lineColor: string;
  lineWidth: number;
  theme: 'standard' | 'grid';
};
export type Camera = { lat: number; lon: number; zoom: number };
export type WorkspaceGroup = {
  id: string;
  name: string;
  color: string;
  visible: boolean;
  /** Canonical ordered references. Absent only for legacy single-group snapshots. */
  pointIds?: string[];
  mode?: Mode;
  lineStyle?: 'solid' | 'dashed';
  lineWidth?: number;
  fillOpacity?: number;
};
export type ExplorationSettings = {
  boundaryIds: string[];
  boundaryStyle: {
    visible?: boolean;
    fillColor: string;
    outlineColor: string;
    opacity: number;
    weight: number;
  };
  radius: {
    centerId: string | null;
    km: number;
    visible: boolean;
    color: string;
  };
};
export type Workspace = {
  version: 1;
  places: Place[];
  selectedId: string | null;
  settings: Settings;
  camera: Camera;
  groups?: WorkspaceGroup[];
  groupSchemaVersion?: 2;
  groupRecovery?: WorkspaceGroup;
  railwaySchemaVersion?: 1;
  railwayLayers?: RailwayLayer[];
  exploration?: ExplorationSettings;
};
/** References only: no protected timetable, credential or arbitrary geometry payload. */
export type RouteStyle = {
  pattern: 'solid' | 'dashed' | 'dotted' | 'dash-dot';
  width: number;
  opacity: number;
  casing: boolean;
};
export type StationSymbol = {
  shape: 'circle' | 'square' | 'diamond' | 'ring';
  size: number;
  color?: string;
};
export type StationStyle = {
  visibility: 'auto' | 'all' | 'terminals';
  labels: 'auto' | 'all' | 'none';
  terminal: StationSymbol;
  intermediate: StationSymbol;
  shared: StationSymbol;
};
export type RailwayLayer = {
  id: string;
  providerId: string;
  catalogVersion: string;
  serviceId: string;
  fromSequence: number;
  toSequence: number;
  color: string;
  visible: boolean;
  accuracyLevel: 1 | 2;
  journeyDate?: string;
  retrievedAt?: string;
  /** Identity shown while the timetable is not loaded; never schedule data. */
  trainNumber?: string;
  trainName?: string;
  routeStyle?: RouteStyle;
  stationStyle?: StationStyle;
};

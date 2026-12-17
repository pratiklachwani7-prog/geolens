export type Point = { lat: number; lon: number };
export type Place = Point & {
  id: string;
  name: string;
  kind: string;
  admin: string;
  countryCode: string;
  custom: boolean;
  sequence: number;
  groupId?: string;
};
export type Mode = 'markers' | 'path' | 'shape' | 'all' | 'hull';
export type SortOrder =
  'custom' | 'original' | 'north' | 'south' | 'east' | 'west';
export type Settings = {
  mode: Mode;
  markers: boolean;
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
  exploration?: ExplorationSettings;
};

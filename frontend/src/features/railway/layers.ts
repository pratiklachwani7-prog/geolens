import { newId } from '../../domain/webCrypto';
import type {
  Workspace,
  RailwayLayer,
  Place,
  Point,
  StationStyle,
} from '../../domain/types';
import {
  parseRailwayLayers,
  DATA_COLORS,
  nextDataColor,
} from '../../domain/workspace';
import type { RailwayService, RailwayStation } from './railway';
import { approvedRailwayService } from './railway';
import type { RailwayMatch } from './provider';
import type { GeographicalLayer } from '../groups/groups';
import { groupExtent } from '../groups/comparison';
import { distanceKm } from '../../domain/spatial';

export const TRAIN_COLORS = DATA_COLORS;
export function addTrainLayer(
  w: Workspace,
  match: RailwayMatch,
  id: string = newId(),
): Workspace {
  const service = match.service;
  if (!approvedRailwayService(service))
    throw new Error('Railway provider is not approved.');
  const indices = service.stops.map((s) => s.sequence),
    from = indices.indexOf(match.fromSequence),
    to = indices.indexOf(match.toSequence);
  if (from < 0 || to <= from)
    throw new Error('Invalid ordered railway selection.');
  const layers = w.railwayLayers ?? [];
  if (
    layers.some(
      (l) =>
        l.providerId === service.provenance.sourceId &&
        l.catalogVersion === service.provenance.datasetVersion &&
        l.serviceId === service.serviceId &&
        l.fromSequence === match.fromSequence &&
        l.toSequence === match.toSequence &&
        l.journeyDate === match.journeyDate,
    )
  )
    throw new Error('This service and stop selection is already on the map.');
  const layer: RailwayLayer = {
    id,
    providerId: service.provenance.sourceId,
    catalogVersion: service.provenance.datasetVersion,
    serviceId: service.serviceId,
    fromSequence: match.fromSequence,
    toSequence: match.toSequence,
    color: nextDataColor(w, 'train'),
    visible: true,
    accuracyLevel: 2,
    ...(match.journeyDate ? { journeyDate: match.journeyDate } : {}),
    ...(service.provenance.retrievedAt
      ? { retrievedAt: service.provenance.retrievedAt }
      : {}),
    trainNumber: service.train.number,
    trainName: service.train.name,
  };
  return {
    ...w,
    railwaySchemaVersion: 1,
    railwayLayers: parseRailwayLayers([...layers, layer]),
  };
}
export function updateTrainLayer(
  w: Workspace,
  id: string,
  changes: Partial<
    Pick<
      RailwayLayer,
      'color' | 'visible' | 'accuracyLevel' | 'routeStyle' | 'stationStyle'
    >
  >,
): Workspace {
  return {
    ...w,
    railwaySchemaVersion: 1,
    railwayLayers: parseRailwayLayers(
      (w.railwayLayers ?? []).map((l) =>
        l.id === id ? { ...l, ...changes } : l,
      ),
    ),
  };
}
export function removeTrainLayer(w: Workspace, id: string): Workspace {
  return { ...w, railwayLayers: w.railwayLayers?.filter((l) => l.id !== id) };
}
/** A readable identity for a saved train, whether or not its timetable is loaded. */
export function trainLabel(
  layer: RailwayLayer,
  services: readonly RailwayService[],
) {
  const train =
    resolveTrain(layer, services)?.service.train ??
    services.find(
      (s) =>
        s.serviceId === layer.serviceId &&
        s.provenance.sourceId === layer.providerId,
    )?.train;
  const number =
    train?.number ?? layer.trainNumber ?? layer.serviceId.replace(/^.*:/, '');
  return { number, name: train?.name ?? layer.trainName ?? `Train ${number}` };
}
export function resolveTrain(
  layer: RailwayLayer,
  services: readonly RailwayService[],
) {
  const service = services.find(
    (s) =>
      s.serviceId === layer.serviceId &&
      s.provenance.sourceId === layer.providerId &&
      s.provenance.datasetVersion === layer.catalogVersion &&
      approvedRailwayService(s),
  );
  if (!service) return null;
  const from = service.stops.findIndex(
      (s) => s.sequence === layer.fromSequence,
    ),
    to = service.stops.findIndex((s) => s.sequence === layer.toSequence);
  return from < 0 || to <= from
    ? null
    : { service, stops: service.stops.slice(from, to + 1) };
}
function point(station: RailwayStation): station is RailwayStation & Point {
  return station.lat !== null && station.lon !== null;
}
function place(station: RailwayStation & Point, index: number): Place {
  return {
    id: `rail:${station.id}`,
    name: station.name,
    lat: station.lat,
    lon: station.lon,
    kind: 'railway station',
    admin: station.code,
    countryCode: '',
    custom: false,
    sequence: index,
  };
}
export function routePattern(id: string) {
  const patterns = [
    '10 6',
    '3 5',
    '14 4 3 4',
    '6 3',
    '2 3 10 3',
    '12 3 2 3',
    '8 5 2 5',
  ];
  return patterns[
    [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % patterns.length
  ];
}
export function railwayMap(
  layers: readonly RailwayLayer[],
  services: readonly RailwayService[],
) {
  const routes: GeographicalLayer[] = [],
    stationStyles = new Map<
      string,
      {
        layerId: string;
        color: string;
        terminal: boolean;
        style?: StationStyle;
      }[]
    >(),
    stations = new Map<string, Place>(),
    membership = new Map<string, { names: string[]; colors: string[] }>(),
    sourceIds = new Set<string>(),
    destinationIds = new Set<string>(),
    previewIds = new Set<string>(),
    unavailable: string[] = [];
  let missing = 0;
  for (const layer of layers) {
    if (!layer.visible) continue;
    const selected = resolveTrain(layer, services);
    if (!selected) {
      unavailable.push(layer.id);
      continue;
    }
    const { service, stops } = selected,
      index = new Map(service.stations.map((s) => [s.id, s]));
    sourceIds.add(`rail:${stops[0].stationId}`);
    destinationIds.add(`rail:${stops.at(-1)!.stationId}`);
    if (layer.id === 'preview')
      for (const stop of stops) previewIds.add(`rail:${stop.stationId}`);
    let segment: Place[] = [],
      part = 0;
    const seen = new Set<string>();
    const occurrences = new Map<string, number[]>();
    for (const stop of stops) {
      const sequences = occurrences.get(stop.stationId) ?? [];
      sequences.push(stop.sequence);
      occurrences.set(stop.stationId, sequences);
    }
    const flush = () => {
      if (layer.accuracyLevel === 2 && segment.length >= 2)
        routes.push({
          id: `railway:${layer.id}:${part++}`,
          name: `${service.provenance.kind === 'synthetic' ? 'Synthetic' : 'Loko schedule'} ${service.train.number} ${service.train.name} L2`,
          points: segment,
          color: layer.color,
          mode: 'path',
          width: layer.routeStyle?.width ?? 3,
          lineOpacity: layer.routeStyle?.opacity ?? 0.85,
          casing: layer.routeStyle?.casing ?? false,
          opacity: 0,
          fill: false,
          dashed: layer.routeStyle?.pattern !== 'solid',
          dashPattern: layer.routeStyle
            ? {
                solid: '',
                dashed: '10 6',
                dotted: '1 6',
                'dash-dot': '12 5 2 5',
              }[layer.routeStyle.pattern]
            : routePattern(layer.serviceId),
        });
      segment = [];
    };
    for (const stop of stops) {
      const station = index.get(stop.stationId)!;
      if (!point(station)) {
        missing++;
        flush();
        continue;
      }
      const p = place(station, stop.sequence);
      segment.push(p);
      stations.set(p.id, p);
      if (!seen.has(p.id)) {
        const styles = stationStyles.get(p.id) ?? [];
        styles.push({
          layerId: layer.id,
          color: layer.color,
          terminal:
            stop.stationId === stops[0].stationId ||
            stop.stationId === stops.at(-1)!.stationId,
          ...(layer.stationStyle ? { style: layer.stationStyle } : {}),
        });
        stationStyles.set(p.id, styles);
        const info = membership.get(p.id) ?? { names: [], colors: [] };
        const sequences = occurrences.get(stop.stationId)!;
        info.names.push(
          `${service.provenance.kind === 'synthetic' ? 'SYNTHETIC' : 'Loko schedule'} ${service.train.number} ${service.train.name} [${layer.fromSequence}–${layer.toSequence}; stops ${sequences.slice(0, 6).join(',')}${sequences.length > 6 ? '…' : ''}]`,
        );
        info.colors.push(layer.color);
        membership.set(p.id, info);
        seen.add(p.id);
      }
    }
    flush();
  }
  return {
    layers: routes,
    stationStyles,
    sourceIds,
    destinationIds,
    previewIds,
    stations: [...stations.values()],
    colors: new Map(
      [...membership].map(([id, value]) => [id, value.colors[0]]),
    ),
    identities: new Map(
      [...stations].map(([id, p]) => [
        id,
        `${p.name} (${p.admin}) — ${membership.get(id)!.names.join('; ')}`,
      ]),
    ),
    sharedColors: new Map(
      [...membership].map(([id, value]) => [id, value.colors]),
    ),
    missing,
    unavailable,
  };
}
export function trainMetrics(
  layer: RailwayLayer,
  services: readonly RailwayService[],
) {
  const selected = resolveTrain(layer, services);
  if (!selected) return null;
  const { service, stops } = selected,
    index = new Map(service.stations.map((s) => [s.id, s])),
    first = stops[0],
    last = stops.at(-1)!;
  const start = first.departureMinutes ?? first.arrivalMinutes,
    end = last.arrivalMinutes ?? last.departureMinutes;
  let knownStraightLineKm = 0,
    missingCoordinates = 0;
  const positions: Point[] = [];
  stops.forEach((stop, i) => {
    const station = index.get(stop.stationId)!;
    if (!point(station)) {
      missingCoordinates++;
      return;
    }
    positions.push(station);
    if (i) {
      const previous = index.get(stops[i - 1].stationId)!;
      if (point(previous)) knownStraightLineKm += distanceKm(previous, station);
    }
  });
  return {
    service,
    stops,
    stationIndex: index,
    stopCount: stops.length,
    uniqueStations: new Set(stops.map((s) => s.stationId)).size,
    durationMinutes: start !== null && end !== null ? end - start : null,
    scheduledDistanceKm:
      first.distanceKm !== null && last.distanceKm !== null
        ? last.distanceKm - first.distanceKm
        : null,
    knownStraightLineKm,
    missingCoordinates,
    extent: groupExtent(positions),
  };
}
export function compareTrains(
  layers: readonly RailwayLayer[],
  catalog: readonly RailwayService[],
) {
  const metrics = layers.map((l) => trainMetrics(l, catalog));
  const unavailableLayerIds = layers
    .filter((_, i) => !metrics[i])
    .map((l) => l.id);
  const complete = layers.length >= 2 && unavailableLayerIds.length === 0;
  const services = metrics.filter(
    (m): m is NonNullable<typeof m> => m !== null,
  );
  const sets = services.map(
      (s) => new Set(s.stops.map((stop) => stop.stationId)),
    ),
    all = new Set(sets.flatMap((set) => [...set]));
  const commonStationIds = [...all]
    .filter((id) => complete && sets.every((set) => set.has(id)))
    .sort();
  return {
    services,
    complete,
    unavailableLayerIds,
    combinedExtent: groupExtent(
      services.flatMap((m) =>
        m.stops.flatMap((stop) => {
          const station = m.stationIndex.get(stop.stationId)!;
          return point(station) ? [station] : [];
        }),
      ),
    ),
    commonStationIds,
    differentStationIds: [...all]
      .filter((id) => complete && !commonStationIds.includes(id))
      .sort(),
    sharedTrackSegments: null,
    trackReason:
      'No verified track geometry; shared scheduled stations do not prove shared tracks.',
  };
}
export function scheduledClock(minutes: number | null) {
  if (minutes === null) return '—';
  const day = Math.floor(minutes / 1440),
    clock = minutes % 1440;
  return `D+${day} ${String(Math.floor(clock / 60)).padStart(2, '0')}:${String(clock % 60).padStart(2, '0')}`;
}

export type RailwayProvenance = {
  sourceId: string;
  sourceUrl: string | null;
  license: string;
  datasetVersion: string;
  observedAt: string;
  kind: 'synthetic' | 'historical' | 'current';
  retrievedAt?: string;
};
export type RailwayStation = {
  id: string;
  code: string;
  name: string;
  lat: number | null;
  lon: number | null;
};
export type ScheduledStop = {
  sequence: number;
  stationId: string;
  arrivalMinutes: number | null;
  departureMinutes: number | null;
  distanceKm: number | null;
};
export type RailwayService = {
  serviceId: string;
  train: { id: string; number: string; name: string };
  timezone: 'Asia/Kolkata';
  provenance: RailwayProvenance;
  stations: RailwayStation[];
  stops: ScheduledStop[];
  runningDays?: string;
};
/** Preserve unique marker stations AND ordered occurrences; ordinary Place[] loses loops. */
export type RailwayJourneySelection = {
  service: RailwayService;
  accuracyLevel: 1 | 2;
};
export function approvedRailwayService(service: RailwayService): boolean {
  const p = service.provenance;
  return (
    (p.kind === 'synthetic' && p.sourceId === 'geolens-synthetic') ||
    (p.kind === 'current' &&
      p.sourceId === 'loko' &&
      p.sourceUrl === 'https://loko.devh.in/docs' &&
      !!p.retrievedAt &&
      /^loko-sha256:[0-9a-f]{64}$/.test(p.datasetVersion))
  );
}

function object(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new Error('Expected a railway record');
  return value as Record<string, unknown>;
}
function text(value: unknown, max = 160): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max)
    throw new Error('Invalid railway text field');
  return value.trim();
}
function number(value: unknown, min: number, max: number): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  )
    throw new Error('Invalid railway number or coordinate');
  return value;
}
function integer(value: unknown, min: number, max: number): number {
  const n = number(value, min, max);
  if (!Number.isInteger(n))
    throw new Error('Expected an integer railway field');
  return n;
}
function boundedArray(value: unknown, min: number): unknown[] {
  if (!Array.isArray(value) || value.length < min || value.length > 1000)
    throw new Error(
      'Railway records must contain 1–1,000 stations or 2–1,000 stops',
    );
  return value;
}
function serviceMinutes(value: unknown): number | null {
  if (value === null) return null;
  const event = object(value);
  const clock = text(event.time, 5);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock))
    throw new Error('Invalid scheduled clock time');
  const day = integer(event.dayOffset, 0, 365);
  return day * 1440 + Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
}
function observedDate(value: unknown): string {
  const date = text(value, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
    throw new Error('Invalid railway observation date');
  const parsed = new Date(`${date}T00:00:00Z`);
  if (
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  )
    throw new Error('Invalid railway observation date');
  return date;
}

/** Normalize a bounded explicit-day schedule; this does not establish provider rights or currency. */
export function normalizeService(
  input: unknown,
  approvedCurrentSource?: 'loko',
): RailwayService {
  const raw = object(input),
    train = object(raw.train),
    provenance = object(raw.provenance);
  const kind = provenance.kind;
  if (
    typeof kind !== 'string' ||
    !['synthetic', 'historical', 'current'].includes(kind)
  )
    throw new Error('Unknown railway provenance kind');
  if (
    kind === 'current' &&
    !(
      approvedCurrentSource === 'loko' &&
      provenance.sourceId === 'loko' &&
      provenance.sourceUrl === 'https://loko.devh.in/docs'
    )
  )
    throw new Error('Current timetable provider is not approved');
  if (raw.timezone !== 'Asia/Kolkata')
    throw new Error(
      'Prototype supports explicit Asia/Kolkata schedule time only',
    );
  const trainNumber = text(train.number, 8);
  if (!/^\d{1,8}$/.test(trainNumber))
    throw new Error('Train number must remain a digit string');
  let sourceUrl: string | null = null;
  if (provenance.sourceUrl !== null) {
    const url = new URL(text(provenance.sourceUrl, 2000));
    if (url.protocol !== 'https:' || url.username || url.password)
      throw new Error('Invalid railway source URL');
    sourceUrl = url.href;
  } else if (kind !== 'synthetic')
    throw new Error('Real railway data requires a source URL');
  const stations = boundedArray(raw.stations, 1).map((value) => {
    const station = object(value);
    if ((station.lat === null) !== (station.lon === null))
      throw new Error(
        'Both unavailable station coordinates must be explicit null.',
      );
    return {
      id: text(station.id),
      code: text(station.code, 16),
      name: text(station.name),
      lat: station.lat === null ? null : number(station.lat, -90, 90),
      lon: station.lon === null ? null : number(station.lon, -180, 180),
    };
  });
  const stops = boundedArray(raw.stops, 2).map((value) => {
    const stop = object(value);
    return {
      sequence: integer(stop.sequence, 1, 1000),
      stationId: text(stop.stationId),
      arrivalMinutes: serviceMinutes(stop.arrival),
      departureMinutes: serviceMinutes(stop.departure),
      distanceKm:
        stop.distanceKm === null ? null : number(stop.distanceKm, 0, 100_000),
    };
  });
  const stationIds = new Set(stations.map((station) => station.id));
  if (
    stationIds.size !== stations.length ||
    new Set(stations.map((station) => station.code)).size !== stations.length
  )
    throw new Error('Duplicate station identity');
  let previousSequence = 0,
    previousEvent = -1,
    previousDistance = -1;
  for (const stop of stops) {
    if (!stationIds.has(stop.stationId))
      throw new Error('Scheduled stop references a missing station');
    if (stop.sequence <= previousSequence)
      throw new Error('Stop sequences must increase');
    if (stop.arrivalMinutes === null && stop.departureMinutes === null)
      throw new Error('Stop has no scheduled event');
    if (
      (stop.arrivalMinutes !== null && stop.arrivalMinutes < previousEvent) ||
      (stop.departureMinutes !== null &&
        stop.departureMinutes < (stop.arrivalMinutes ?? previousEvent))
    )
      throw new Error(
        'Scheduled events move backwards; explicit day offsets are required',
      );
    if (stop.distanceKm !== null && stop.distanceKm < previousDistance)
      throw new Error('Cumulative railway distance decreases');
    previousSequence = stop.sequence;
    previousEvent = stop.departureMinutes ?? stop.arrivalMinutes!;
    if (stop.distanceKm !== null) previousDistance = stop.distanceKm;
  }
  return {
    serviceId: text(raw.serviceId),
    train: { id: text(train.id), number: trainNumber, name: text(train.name) },
    timezone: 'Asia/Kolkata',
    provenance: {
      sourceId: text(provenance.sourceId),
      sourceUrl,
      license: text(provenance.license),
      datasetVersion: text(provenance.datasetVersion),
      observedAt: observedDate(provenance.observedAt),
      kind: kind as RailwayProvenance['kind'],
      ...(typeof provenance.retrievedAt === 'string' &&
      Number.isFinite(Date.parse(provenance.retrievedAt))
        ? { retrievedAt: new Date(provenance.retrievedAt).toISOString() }
        : {}),
    },
    stations,
    stops,
  };
}

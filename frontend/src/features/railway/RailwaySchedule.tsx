import { useState } from 'react';
import type { RailwayMatch } from './provider';

export function humanRetrieval(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value)))
    return 'Retrieval time unavailable';
  return (
    new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    }).format(new Date(value)) + ' IST'
  );
}
export function journeyClock(minutes: number | null) {
  if (minutes === null) return '—';
  const day = Math.floor(minutes / 1440),
    clock = minutes % 1440;
  return `${String(Math.floor(clock / 60)).padStart(2, '0')}:${String(clock % 60).padStart(2, '0')}${day ? ` · day ${day + 1}` : ''}`;
}
export function RailwaySchedule({
  match,
  onStation,
  showCredit = true,
}: {
  match: RailwayMatch;
  onStation?: (id: string) => void;
  showCredit?: boolean;
}) {
  const [page, setPage] = useState(0);
  const service = match.service,
    index = new Map(service.stations.map((s) => [s.id, s]));
  const stops = service.stops.filter(
    (s) => s.sequence >= match.fromSequence && s.sequence <= match.toSequence,
  );
  const start =
    Math.min(page, Math.max(0, Math.ceil(stops.length / 50) - 1)) * 50;
  return (
    <div className="journey-schedule">
      <div className="journey-ends">
        <div>
          <strong>
            {journeyClock(stops[0].departureMinutes ?? stops[0].arrivalMinutes)}
          </strong>
          <span>{index.get(stops[0].stationId)?.name}</span>
        </div>
        <span aria-hidden="true">→</span>
        <div>
          <strong>
            {journeyClock(
              stops.at(-1)!.arrivalMinutes ?? stops.at(-1)!.departureMinutes,
            )}
          </strong>
          <span>{index.get(stops.at(-1)!.stationId)?.name}</span>
        </div>
      </div>
      <p className="schedule-meta">
        {stops.length} scheduled stops · Times in India
      </p>
      <ol
        className="station-timeline"
        aria-label="Scheduled stops"
        start={start + 1}
      >
        {stops.slice(start, start + 50).map((stop) => {
          const station = index.get(stop.stationId)!;
          return (
            <li key={stop.sequence}>
              <span className="stop-clock">
                {journeyClock(stop.departureMinutes ?? stop.arrivalMinutes)}
              </span>
              <span className="stop-symbol" aria-hidden="true" />
              <div>
                {onStation ? (
                  <button
                    className="text-button"
                    onClick={() => onStation(station.id)}
                  >
                    {station.name}
                  </button>
                ) : (
                  <strong>{station.name}</strong>
                )}
                <small>
                  {station.code} · Stop {stop.sequence}
                  {station.lat === null ? ' · No coordinates' : ''}
                </small>
                <details>
                  <summary>Times and details</summary>
                  <p>
                    Arrival {journeyClock(stop.arrivalMinutes)}; departure{' '}
                    {journeyClock(stop.departureMinutes)}. Scheduled distance{' '}
                    {stop.distanceKm ?? 'unknown'} km.
                  </p>
                </details>
              </div>
            </li>
          );
        })}
      </ol>
      {stops.length > 50 && (
        <div className="timeline-pagination">
          <button
            className="secondary"
            disabled={start === 0}
            onClick={() => setPage((n) => Math.max(0, n - 1))}
          >
            Previous stops
          </button>
          <span>
            {start + 1}–{Math.min(start + 50, stops.length)} of {stops.length}
          </span>
          <button
            className="secondary"
            disabled={start + 50 >= stops.length}
            onClick={() => setPage((n) => n + 1)}
          >
            Next stops
          </button>
        </div>
      )}
      {showCredit && (
        <p className="rail-source-credit">
          <a href="https://loko.devh.in" target="_blank" rel="noreferrer">
            Train data by Loko
          </a>
        </p>
      )}
      <details className="provider-details">
        <summary>Source and operating information</summary>
        <p>
          Scheduled data via{' '}
          <a href="https://loko.devh.in/docs" target="_blank" rel="noreferrer">
            Loko
          </a>
          . Retrieved {humanRetrieval(service.provenance.retrievedAt)}. Schedule
          validity, refresh cadence and upstream provenance are not supplied.
          Verify operation before travel. No booking or live position. Straight
          connections are approximate geography, never railway tracks.
        </p>
        <details>
          <summary>Technical source details</summary>
          <p>
            Operating-days encoding: {service.runningDays ?? 'unavailable'};
            meaning unverified, not a daily-operation guarantee. Retrieval:{' '}
            {service.provenance.retrievedAt ?? 'unavailable'}. Version:{' '}
            {service.provenance.datasetVersion}.
          </p>
        </details>
      </details>
    </div>
  );
}

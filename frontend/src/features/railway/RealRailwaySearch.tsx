import { useEffect, useRef, useState } from 'react';
import type { Workspace } from '../../domain/types';
import type { RailwayService } from './railway';
import type { RailwayMatch } from './provider';
import { searchServices } from './provider';
import { lokoProvider } from './lokoProvider';
import type { TrainOption, StationOption } from './lokoProvider';

export function RealRailwaySearch({
  workspace,
  onService,
  onAdd,
}: {
  workspace: Workspace;
  onService: (s: RailwayService) => void;
  onAdd: (m: RailwayMatch) => void;
}) {
  const [method, setMethod] = useState('train'),
    [query, setQuery] = useState(''),
    [date, setDate] = useState('');
  const [source, setSource] = useState(''),
    [destination, setDestination] = useState('');
  const [codes, setCodes] = useState({ from: '', to: '' }),
    [choices, setChoices] = useState<{
      from: StationOption[];
      to: StationOption[];
    }>({ from: [], to: [] });
  const [options, setOptions] = useState<TrainOption[]>([]),
    [matches, setMatches] = useState<RailwayMatch[]>([]),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState('');
  const controller = useRef<AbortController | null>(null),
    version = useRef(0);
  useEffect(
    () => () => {
      version.current++;
      controller.current?.abort();
    },
    [],
  );
  function invalidate() {
    version.current++;
    controller.current?.abort();
    setBusy(false);
    setOptions([]);
    setMatches([]);
    setStatus('');
  }
  async function run<T>(
    work: (signal: AbortSignal) => Promise<T>,
    apply: (result: T) => void,
  ) {
    const id = ++version.current;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    setStatus('');
    try {
      const value = await work(abort.signal);
      if (id === version.current) apply(value);
    } catch (error) {
      if (id === version.current && !abort.signal.aborted)
        setStatus(
          error instanceof Error
            ? error.message
            : 'Real railway request failed.',
        );
    } finally {
      if (id === version.current) setBusy(false);
    }
  }
  function load(option: TrainOption, existingVersion?: string) {
    setMatches([]);
    void run(
      (signal) => lokoProvider.loadService(option.number, signal),
      (service) => {
        onService(service);
        const found =
          option.fromCode && option.toCode
            ? searchServices([service], {
                kind: 'stations',
                fromId: 'IR:' + option.fromCode,
                toId: 'IR:' + option.toCode,
              }).matches
            : [
                {
                  service,
                  fromSequence: service.stops[0].sequence,
                  toSequence: service.stops.at(-1)!.sequence,
                },
              ];
        if (!found.length)
          throw new Error(
            'The returned schedule does not contain this ordered station pair. No substitute journey was added.',
          );
        setMatches(
          found.map((m) => ({
            ...m,
            ...(option.journeyDate ? { journeyDate: option.journeyDate } : {}),
          })),
        );
        setStatus(
          existingVersion
            ? existingVersion === service.provenance.datasetVersion
              ? 'Saved timetable version restored.'
              : 'Saved timetable changed. Old references remain unavailable; review and explicitly add the new version.'
            : 'Schedule loaded. Review the stops and add a journey.',
        );
      },
    );
  }
  return (
    <section aria-label="Real Indian railway search">
      <p className="hint">
        Real schedules via{' '}
        <a href="https://loko.devh.in/docs" target="_blank" rel="noreferrer">
          Loko
        </a>
        . Requests go directly to Loko only on your actions. L1 station markers
        / L2 straight connections are not tracks.
      </p>
      <details className="provider-details">
        <summary>Source information and travel limits</summary>
        <p className="hint">
          No booking or live tracking. Provider refresh, schedule validity and
          upstream provenance are not supplied. Verify operation before travel.
        </p>
      </details>
      <label>
        Real train search method
        <select
          value={method}
          onChange={(e) => {
            invalidate();
            setMethod(e.target.value);
          }}
        >
          <option value="train">Train number or name</option>
          <option value="stations">Source and destination stations</option>
        </select>
      </label>
      {method === 'train' ? (
        <label>
          Real train number or name
          <input
            maxLength={160}
            value={query}
            onChange={(e) => {
              invalidate();
              setQuery(e.target.value);
            }}
            placeholder="Train number or partial name"
          />
        </label>
      ) : (
        <>
          {(['from', 'to'] as const).map((side) => (
            <div key={side}>
              <label>
                {side === 'from'
                  ? 'Source station name or code'
                  : 'Destination station name or code'}
                <input
                  maxLength={80}
                  value={side === 'from' ? source : destination}
                  onChange={(e) => {
                    invalidate();
                    (side === 'from' ? setSource : setDestination)(
                      e.target.value,
                    );
                    setCodes((old) => ({ ...old, [side]: '' }));
                    setChoices((old) => ({ ...old, [side]: [] }));
                  }}
                />
              </label>
              <button
                className="secondary"
                disabled={
                  busy || !(side === 'from' ? source : destination).trim()
                }
                onClick={() =>
                  void run(
                    (signal) =>
                      lokoProvider.searchStations(
                        side === 'from' ? source : destination,
                        signal,
                      ),
                    (items) => {
                      setChoices((old) => ({ ...old, [side]: items }));
                      setStatus(
                        items.length
                          ? 'Choose the intended canonical station code.'
                          : 'No station matches.',
                      );
                    },
                  )
                }
              >
                Search {side === 'from' ? 'source' : 'destination'} stations
              </button>
              <label>
                {side === 'from'
                  ? 'Canonical source station'
                  : 'Canonical destination station'}
                <select
                  value={codes[side]}
                  onChange={(e) => {
                    invalidate();
                    setCodes((old) => ({ ...old, [side]: e.target.value }));
                  }}
                >
                  <option value="">Choose station</option>
                  {choices[side].map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ))}
          <label>
            Railway journey date
            <input
              type="date"
              value={date}
              onChange={(e) => {
                invalidate();
                setDate(e.target.value);
              }}
            />
          </label>
        </>
      )}
      <button
        className="secondary"
        disabled={
          busy ||
          (method === 'train'
            ? !query.trim()
            : !codes.from || !codes.to || !date)
        }
        onClick={() => {
          setMatches([]);
          void run(
            (signal) =>
              method === 'train'
                ? lokoProvider.searchTrains(query, signal)
                : lokoProvider.findTrains(codes.from, codes.to, date, signal),
            (items) => {
              setOptions(items);
              setStatus(
                items.length
                  ? `${items.length} provider matches displayed (maximum50); refine if needed.`
                  : 'No real trains found. No fictional fallback.',
              );
            },
          );
        }}
      >
        Search real trains
      </button>
      {busy && (
        <>
          <p role="status">Requesting real railway data…</p>
          <button
            className="text-button"
            onClick={() => {
              invalidate();
              setStatus('Real railway request cancelled.');
            }}
          >
            Cancel real railway request
          </button>
        </>
      )}
      <ul className="rail-search-results">
        {options.map((option, i) => (
          <li key={option.number + ':' + i}>
            <div className="result-copy">
              <strong>
                {option.number} · {option.name}
              </strong>
            </div>
            <button
              className="secondary"
              aria-label={`Load schedule ${option.name} ${option.number}`}
              disabled={busy || option.runsOnDate === false}
              onClick={() => load(option)}
            >
              Load schedule
            </button>
            {option.fromCode && (
              <p>
                {option.nearby
                  ? 'Nearby-station alternative'
                  : 'Exact requested stations'}
                : {option.fromCode} → {option.toCode}; {option.journeyDate}.{' '}
                {option.runsOnDate === true
                  ? 'Provider reports operation for requested date.'
                  : option.runsOnDate === false
                    ? 'Provider reports no operation on requested date.'
                    : 'Operation on this date is unconfirmed.'}
              </p>
            )}
          </li>
        ))}
      </ul>
      {matches.map((match) => (
        <div
          key={
            match.service.serviceId +
            ':' +
            match.fromSequence +
            ':' +
            match.toSequence
          }
        >
          <p>
            {match.service.train.name}; {match.service.stops.length} scheduled
            stopping occurrences;{' '}
            {match.service.stations.filter((s) => s.lat !== null).length}/
            {match.service.stations.length} canonical station coordinates.
            Retrieved {match.service.provenance.retrievedAt}. Validity not
            supplied. Operating-days value:{' '}
            {match.service.runningDays ?? 'unavailable'} (provider encoding; no
            daily-operation assumption).
          </p>
          <button className="secondary" onClick={() => onAdd(match)}>
            Add real journey {match.service.train.number} stops{' '}
            {match.fromSequence}–{match.toSequence}
          </button>
        </div>
      ))}
      {!!workspace.railwayLayers?.some((l) => l.providerId === 'loko') && (
        <details open>
          <summary>Saved real railway references</summary>
          <p>
            Opening a workspace does not poll a provider. Explicitly load each
            saved timetable; changed content never replaces an old version
            silently.
          </p>
          {workspace.railwayLayers
            .filter((l) => l.providerId === 'loko')
            .map((layer) => (
              <button
                className="secondary"
                key={layer.id}
                disabled={busy}
                onClick={() => {
                  const number = layer.serviceId.replace(/^loko:/, '');
                  load(
                    {
                      number,
                      name: 'Saved train',
                      ...(layer.journeyDate
                        ? { journeyDate: layer.journeyDate }
                        : {}),
                    },
                    layer.catalogVersion,
                  );
                }}
              >
                Load saved train {layer.serviceId.replace(/^loko:/, '')}
              </button>
            ))}
        </details>
      )}
      {status && <p role="status">{status}</p>}
    </section>
  );
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Workspace, Place } from '../../domain/types';
import type { createGeocoder } from '../../providers/photon';
import type { RailwayService } from './railway';
import type { RailwayMatch } from './provider';
import { searchServices } from './provider';
import { lokoProvider } from './lokoProvider';
import type { TrainOption } from './lokoProvider';
import { RailwaySchedule } from './RailwaySchedule';
import { StationAutocomplete } from './StationAutocomplete';
import { resolveStation, stationsNear } from './stationResolution';
import { trainLabel } from './layers';
import type { StationResolution } from './stationResolution';
type Side = 'from' | 'to';

export function RealRailwaySearch({
  workspace,
  onService,
  onAdd,
  onPreview,
  active = true,
  geocode,
  onStyle,
  onFocus,
  onRemove,
  services,
}: {
  workspace: Workspace;
  onService: (s: RailwayService) => void;
  onAdd: (m: RailwayMatch) => void;
  onPreview: (m: RailwayMatch | null) => void;
  active?: boolean;
  geocode: ReturnType<typeof createGeocoder>;
  onStyle: (id: string) => void;
  onFocus: (id: string) => void;
  onRemove: (id: string) => void;
  services: RailwayService[];
}) {
  const [method, setMethod] = useState('train'),
    [query, setQuery] = useState(''),
    [date, setDate] = useState('');
  const [source, setSource] = useState(''),
    [destination, setDestination] = useState('');
  const [codes, setCodes] = useState({ from: '', to: '' });
  const [resolutions, setResolutions] = useState<
    Partial<Record<Side, StationResolution>>
  >({});
  const [chosenPlaces, setChosenPlaces] = useState<
    Partial<Record<Side, Place>>
  >({});
  const [options, setOptions] = useState<TrainOption[]>([]),
    [matches, setMatches] = useState<RailwayMatch[]>([]),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState('');
  const [selectedMatch, setSelectedMatch] = useState(0);
  const controller = useRef<AbortController | null>(null),
    version = useRef(0);
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const scroll = root.current?.closest('.sidebar-content');
    if (matches.length && scroll) scroll.scrollTop = 0;
  }, [matches]);
  useEffect(
    () => () => {
      version.current++;
      controller.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (!active) {
      version.current++;
      controller.current?.abort();
      queueMicrotask(() => setBusy(false));
    }
  }, [active]);
  function invalidate() {
    version.current++;
    controller.current?.abort();
    setBusy(false);
    setOptions([]);
    setMatches([]);
    setSelectedMatch(0);
    onPreview(null);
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
          error instanceof Error ? error.message : 'Train search failed.',
        );
    } finally {
      if (id === version.current) setBusy(false);
    }
  }
  function chooseStation(side: Side, station: { code: string; name: string }) {
    invalidate();
    (side === 'from' ? setSource : setDestination)(
      `${station.name} (${station.code})`,
    );
    setCodes((old) => ({ ...old, [side]: station.code }));
    setResolutions((old) => ({ ...old, [side]: { kind: 'station', station } }));
  }
  const stationSources = {
    ...lokoProvider,
    geocode: (q: string, signal: AbortSignal) => geocode(q, signal, true),
  };
  function load(option: TrainOption, existingVersion?: string) {
    setMatches([]);
    setSelectedMatch(0);
    onPreview(null);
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
        onPreview({
          ...found[0],
          ...(option.journeyDate ? { journeyDate: option.journeyDate } : {}),
        });
        setStatus(
          existingVersion &&
            existingVersion !== service.provenance.datasetVersion
            ? 'Saved timetable changed. Old references remain unavailable; review and explicitly add the new version.'
            : '',
        );
      },
    );
  }
  return (
    <section
      ref={root}
      className="real-railway-search"
      aria-label="Indian railway search"
      data-preview={matches.length > 0}
    >
      {!matches.length && (
        <p className="rail-source-credit">
          <a href="https://loko.devh.in" target="_blank" rel="noreferrer">
            Train data by Loko
          </a>
        </p>
      )}
      {!matches.length && (
        <p className="hint">
          Searches go to Loko.{' '}
          {method === 'stations' &&
            'Places in India without a matching station are looked up with Photon. Results include trains from stations within 25 km. '}
          Verify schedules before travel.
        </p>
      )}
      {!matches.length && (
        <>
          <div
            className="entry-tabs"
            role="group"
            aria-label="Train search method"
          >
            <button
              aria-pressed={method === 'train'}
              onClick={() => {
                invalidate();
                setMethod('train');
              }}
            >
              Number or name
            </button>
            <button
              aria-pressed={method === 'stations'}
              onClick={() => {
                invalidate();
                setMethod('stations');
              }}
            >
              Between stations
            </button>
          </div>
          {method === 'train' ? (
            <label>
              Train name or number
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
                  <StationAutocomplete
                    label={side === 'from' ? 'From' : 'To'}
                    value={side === 'from' ? source : destination}
                    selected={!!codes[side]}
                    active={active && !busy}
                    onChange={(value) => {
                      invalidate();
                      (side === 'from' ? setSource : setDestination)(value);
                      setCodes((old) => ({ ...old, [side]: '' }));
                      setResolutions((old) => ({ ...old, [side]: undefined }));
                      setChosenPlaces((old) => ({ ...old, [side]: undefined }));
                    }}
                    onSelect={(station) => chooseStation(side, station)}
                  />
                  {resolutions[side]?.kind === 'station' &&
                    resolutions[side].nearby && (
                      <p className="hint">
                        Nearest eligible in Loko’s25km coverage:{' '}
                        {resolutions[side].station.name} ·{' '}
                        {resolutions[side].nearby.distanceKm.toFixed(1)} km from{' '}
                        {resolutions[side].nearby.placeName}. Edit{' '}
                        {side === 'from' ? 'From' : 'To'} to change it. This
                        does not guarantee a direct train.
                      </p>
                    )}
                  {resolutions[side]?.kind === 'choose-station' && (
                    <fieldset className="place-clarification station-choices">
                      <legend>
                        {resolutions[side].placeName
                          ? `Stations within 25 km of ${resolutions[side].placeName}`
                          : `Which station for ${side === 'from' ? 'From' : 'To'}?`}
                      </legend>
                      {resolutions[side].stations.map((station) => (
                        <button
                          className="secondary"
                          key={station.code}
                          onClick={() => chooseStation(side, station)}
                        >
                          {station.name} <span>{station.code}</span>
                          {station.distanceKm !== undefined &&
                            ` · ${station.distanceKm.toFixed(1)} km`}
                        </button>
                      ))}
                      {!resolutions[side].placeName && (
                        <button
                          className="text-button"
                          disabled={busy}
                          onClick={() =>
                            void run(
                              (signal) =>
                                stationsNear(
                                  side === 'from' ? source : destination,
                                  signal,
                                  stationSources,
                                ),
                              (result) =>
                                result.kind === 'clarify'
                                  ? setStatus(result.message)
                                  : setResolutions((old) => ({
                                      ...old,
                                      [side]: result,
                                    })),
                            )
                          }
                        >
                          Show all stations near this city
                        </button>
                      )}
                    </fieldset>
                  )}
                  {resolutions[side]?.kind === 'choose-place' && (
                    <fieldset className="place-clarification">
                      <legend>
                        Which place for {side === 'from' ? 'From' : 'To'}?
                      </legend>
                      {resolutions[side].places.map((place) => (
                        <button
                          className="secondary"
                          key={place.id}
                          onClick={() => {
                            setChosenPlaces((old) => ({
                              ...old,
                              [side]: place,
                            }));
                            setResolutions((old) => ({
                              ...old,
                              [side]: undefined,
                            }));
                            setStatus('Place chosen. Find trains to continue.');
                          }}
                        >
                          {place.name}, {place.admin || place.countryCode}
                        </button>
                      ))}
                    </fieldset>
                  )}
                </div>
              ))}
              <label>
                Journey date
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
                : !source.trim() || !destination.trim() || !date)
            }
            onClick={() => {
              setMatches([]);
              void run(
                async (signal) => {
                  if (method === 'train')
                    return {
                      items: await lokoProvider.searchTrains(query, signal),
                      resolved: {},
                    };
                  const resolved: Partial<Record<Side, StationResolution>> = {};
                  const chosenCodes = { ...codes };
                  for (const side of ['from', 'to'] as const) {
                    if (chosenCodes[side]) continue;
                    const result = await resolveStation(
                      side === 'from' ? source : destination,
                      signal,
                      stationSources,
                      chosenPlaces[side],
                    );
                    resolved[side] = result;
                    if (result.kind !== 'station')
                      return { items: [], resolved };
                    chosenCodes[side] = result.station.code;
                  }
                  return {
                    items: await lokoProvider.findTrains(
                      chosenCodes.from,
                      chosenCodes.to,
                      date,
                      signal,
                    ),
                    resolved,
                  };
                },
                ({ items, resolved }) => {
                  setResolutions((old) => ({ ...old, ...resolved }));
                  for (const side of ['from', 'to'] as const) {
                    const result = resolved[side];
                    if (result?.kind === 'station') {
                      setCodes((old) => ({
                        ...old,
                        [side]: result.station.code,
                      }));
                      (side === 'from' ? setSource : setDestination)(
                        `${result.station.name} (${result.station.code})`,
                      );
                    }
                  }
                  setOptions(items);
                  const clarification = Object.values(resolved).find(
                    (r) => r.kind !== 'station',
                  );
                  setStatus(
                    clarification
                      ? clarification.kind === 'clarify'
                        ? clarification.message
                        : clarification.kind === 'choose-station'
                          ? 'Choose a station, then find trains.'
                          : 'Choose which place you mean, then find trains.'
                      : items.length
                        ? `${items.length} ${items.length === 1 ? 'train' : 'trains'} found.`
                        : 'No trains found. Change your search and try again.',
                  );
                },
              );
            }}
          >
            Find trains
          </button>
          {busy && (
            <>
              <p role="status">Finding trains…</p>
              <button
                className="text-button"
                onClick={() => {
                  invalidate();
                  setStatus('Search cancelled.');
                }}
              >
                Cancel search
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
                  aria-label={`Preview journey ${option.name} ${option.number}`}
                  disabled={busy || option.runsOnDate === false}
                  onClick={() => load(option)}
                >
                  Preview journey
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
        </>
      )}
      {matches.length > 1 && (
        <label>
          Scheduled segment
          <select
            aria-label="Scheduled segment"
            value={selectedMatch}
            onChange={(e) => {
              const next = Number(e.target.value);
              setSelectedMatch(next);
              onPreview(matches[next]);
            }}
          >
            {matches.map((m, i) => (
              <option key={`${m.fromSequence}:${m.toSequence}`} value={i}>
                Stops {m.fromSequence}–{m.toSequence}
              </option>
            ))}
          </select>
        </label>
      )}
      {matches.slice(selectedMatch, selectedMatch + 1).map((match) => {
        const added = workspace.railwayLayers?.find(
          (l) =>
            l.providerId === match.service.provenance.sourceId &&
            l.catalogVersion === match.service.provenance.datasetVersion &&
            l.serviceId === match.service.serviceId &&
            l.fromSequence === match.fromSequence &&
            l.toSequence === match.toSequence &&
            l.journeyDate === match.journeyDate,
        );
        return (
          <div
            className="journey-preview"
            key={
              match.service.serviceId +
              ':' +
              match.fromSequence +
              ':' +
              match.toSequence
            }
          >
            <div className="journey-toolbar">
              <button
                className="text-button back-to-matches"
                onClick={() => {
                  setMatches([]);
                  onPreview(null);
                }}
              >
                ← All matches
              </button>
              <button
                className="secondary"
                onClick={() => {
                  invalidate();
                  setQuery('');
                  requestAnimationFrame(() =>
                    root.current?.querySelector('input')?.focus(),
                  );
                }}
              >
                New search
              </button>
            </div>
            <h2 className="journey-title">{match.service.train.name}</h2>
            <p className="schedule-meta">
              {match.service.train.number} ·{' '}
              <a
                className="journey-provider-credit"
                href="https://loko.devh.in"
                target="_blank"
                rel="noreferrer"
              >
                Train data by Loko
              </a>
            </p>
            <RailwaySchedule match={match} showCredit={false} />
            <div className="journey-primary">
              {added ? (
                <div className="route-added-actions">
                  <strong>Added to map</strong>
                  <div>
                    <button
                      className="secondary"
                      onClick={() => onStyle(added.id)}
                    >
                      Style route
                    </button>
                    <button
                      className="secondary"
                      onClick={() => onFocus(added.id)}
                    >
                      Focus route
                    </button>
                    <button
                      className="secondary"
                      onClick={() => {
                        onRemove(added.id);
                        invalidate();
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="primary"
                  aria-label={`Add journey ${match.service.train.number} stops ${match.fromSequence}–${match.toSequence}`}
                  onClick={() => onAdd(match)}
                >
                  Add to map
                </button>
              )}
            </div>
          </div>
        );
      })}
      {!matches.length &&
        !!workspace.railwayLayers?.some((l) => l.providerId === 'loko') && (
          <details open={!query && !matches.length && !options.length}>
            <summary>Saved trains</summary>
            <p>
              Load a train to show its timetable and route. Saved versions are
              never replaced silently.
            </p>
            {workspace.railwayLayers
              .filter((l) => l.providerId === 'loko')
              .map((layer) => {
                const { name, number } = trainLabel(layer, services);
                return (
                  <div className="saved-train" key={layer.id}>
                    <span className="layer-name">
                      <strong>{name}</strong>
                      <small>
                        {number}
                        {layer.journeyDate && ` · ${layer.journeyDate}`}
                      </small>
                    </span>
                    <button
                      className="secondary"
                      aria-label={`Load saved train ${number}`}
                      disabled={busy}
                      onClick={() =>
                        load(
                          {
                            number: layer.serviceId.replace(/^loko:/, ''),
                            name,
                            ...(layer.journeyDate
                              ? { journeyDate: layer.journeyDate }
                              : {}),
                          },
                          layer.catalogVersion,
                        )
                      }
                    >
                      Load
                    </button>
                    <button
                      className="text-button"
                      aria-label={`Remove saved train ${number}`}
                      onClick={() => {
                        onRemove(layer.id);
                        setStatus(`${name} removed.`);
                      }}
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
          </details>
        )}
      {!matches.length && (
        <details className="provider-details">
          <summary>Source information and travel limits</summary>
          <p className="hint">
            No booking or live tracking. Provider refresh, schedule validity and
            upstream provenance are not supplied. Verify operation before
            travel.
          </p>
        </details>
      )}
      {status && <p role="status">{status}</p>}
    </section>
  );
}

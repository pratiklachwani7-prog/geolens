import { useEffect, useRef, useState } from 'react';
import type { Workspace, RailwayLayer } from '../../domain/types';
import type { RailwayService } from './railway';
import { searchRailway, stationChoices } from './provider';
import type { RailwaySearchResult, RailwayMatch } from './provider';
import { syntheticProvider } from './syntheticProvider';
import { RealRailwaySearch } from './RealRailwaySearch';
import {
  addTrainLayer,
  updateTrainLayer,
  removeTrainLayer,
  trainMetrics,
  compareTrains,
  scheduledClock,
  resolveTrain,
} from './layers';

type Props = {
  managementOnly?: boolean;
  workspace: Workspace;
  onChange: (w: Workspace) => void;
  services: RailwayService[];
  loading: boolean;
  error: string;
  retry: () => void;
  enabled: boolean;
  onEnabled: (enabled: boolean) => void;
  onFit: (bounds: [number, number, number, number]) => void;
  selectedStationId: string | null;
  onStation: (id: string) => void;
  onRealService: (service: RailwayService) => void;
};
export default function RailwayPanel(props: Props) {
  const { workspace, services } = props;
  const [kind, setKind] = useState<'train' | 'stations'>('train'),
    [text, setText] = useState(''),
    [from, setFrom] = useState(''),
    [to, setTo] = useState(''),
    [result, setResult] = useState<RailwaySearchResult | null>(null),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(''),
    [selected, setSelected] = useState(''),
    [compareIds, setCompareIds] = useState<string[]>([]);
  const request = useRef(0),
    controller = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      request.current++;
      controller.current?.abort();
    },
    [],
  );
  function invalidate() {
    request.current++;
    controller.current?.abort();
    setResult(null);
    setBusy(false);
    setStatus('');
  }
  async function search() {
    invalidate();
    const version = ++request.current,
      abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    try {
      const next = await searchRailway(
        syntheticProvider,
        kind === 'train' ? { kind, text } : { kind, fromId: from, toId: to },
        abort.signal,
      );
      if (request.current === version) setResult(next);
    } catch (error) {
      if (request.current === version && !abort.signal.aborted)
        setStatus(
          error instanceof Error ? error.message : 'Railway search failed.',
        );
    } finally {
      if (request.current === version) setBusy(false);
    }
  }
  function change(operation: () => Workspace) {
    try {
      props.onChange(operation());
      setStatus('Railway layer updated.');
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : 'Railway change failed.',
      );
    }
  }
  function add(match: RailwayMatch) {
    change(() => {
      const next = addTrainLayer(workspace, match),
        layer = next.railwayLayers!.at(-1)!;
      setSelected(layer.id);
      const extent = trainMetrics(layer, services)?.extent;
      if (extent) props.onFit(extent.bounds);
      return next;
    });
  }
  const stations = stationChoices(services),
    layers = workspace.railwayLayers ?? [],
    active = layers.find((l) => l.id === selected) ?? layers[0];
  const selectedStation = stations.find(
    (s) =>
      `rail:${s.id}` === props.selectedStationId ||
      s.id === props.selectedStationId,
  );
  const compared = compareTrains(
    layers.filter((l) => compareIds.includes(l.id)),
    services,
  );
  return (
    <section aria-label="Railway explorer">
      <h2>Railway explorer</h2>
      {props.enabled && (
        <p className="notice" role="note">
          <strong>SYNTHETIC — FICTIONAL DATA ONLY.</strong> No current trains,
          booking, live tracking or actual railway tracks in this demo. Uncheck
          demo search to use the real Loko provider. Fiction is never a
          provider-error fallback.
        </p>
      )}
      {!props.managementOnly && (
        <>
          <label className="check">
            <input
              type="checkbox"
              checked={props.enabled}
              onChange={(e) => {
                invalidate();
                props.onEnabled(e.target.checked);
              }}
            />
            Use fictional train data for search
          </label>
          {!props.enabled && (
            <RealRailwaySearch
              workspace={workspace}
              onService={props.onRealService}
              onAdd={add}
            />
          )}
        </>
      )}
      {props.loading && <p role="status">Loading synthetic railway catalog…</p>}
      {props.error && (
        <p role="alert">
          {props.error}{' '}
          <button className="secondary" onClick={props.retry}>
            Retry railway data
          </button>
        </p>
      )}
      {props.enabled && !props.managementOnly && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void search();
          }}
        >
          <label>
            Train search method
            <select
              value={kind}
              onChange={(e) => {
                invalidate();
                setKind(e.target.value as typeof kind);
              }}
            >
              <option value="train">Train number or name</option>
              <option value="stations">Source and destination stations</option>
            </select>
          </label>
          {kind === 'train' ? (
            <label>
              Train number or name
              <input
                value={text}
                maxLength={160}
                placeholder="90001 or Synthetic Loop"
                onChange={(e) => {
                  invalidate();
                  setText(e.target.value);
                }}
              />
            </label>
          ) : (
            <>
              <label>
                Source railway station
                <select
                  value={from}
                  onChange={(e) => {
                    invalidate();
                    setFrom(e.target.value);
                  }}
                >
                  <option value="">Choose source station</option>
                  {stations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                      {s.lat === null ? ' — coordinates unavailable' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Destination railway station
                <select
                  value={to}
                  onChange={(e) => {
                    invalidate();
                    setTo(e.target.value);
                  }}
                >
                  <option value="">Choose destination station</option>
                  {stations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                      {s.lat === null ? ' — coordinates unavailable' : ''}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          <button
            className="secondary"
            disabled={
              busy ||
              props.loading ||
              !services.length ||
              (kind === 'train' ? !text.trim() : !from || !to)
            }
          >
            {busy ? 'Searching trains…' : 'Search trains'}
          </button>
          {busy && (
            <button
              type="button"
              className="text-button"
              onClick={() => {
                invalidate();
                setStatus('Train search cancelled.');
              }}
            >
              Cancel train search
            </button>
          )}
        </form>
      )}
      {result && !props.managementOnly && (
        <div aria-label="Train search results">
          <p role="status">
            {result.total
              ? `${result.total} synthetic service selections found${result.capped ? '; showing first50, refine your search' : ''}.`
              : 'No synthetic services match this request. Real services were not searched.'}
          </p>
          <ul className="rail-search-results">
            {result.matches.map((match) => {
              const s = match.service,
                first = s.stations.find(
                  (station) =>
                    station.id ===
                    s.stops.find(
                      (stop) => stop.sequence === match.fromSequence,
                    )!.stationId,
                )!,
                last = s.stations.find(
                  (station) =>
                    station.id ===
                    s.stops.find((stop) => stop.sequence === match.toSequence)!
                      .stationId,
                )!;
              return (
                <li
                  key={`${s.serviceId}:${match.fromSequence}:${match.toSequence}`}
                >
                  <button className="secondary" onClick={() => add(match)}>
                    Add {s.train.name} {s.train.number} · {match.fromSequence}–
                    {match.toSequence}
                  </button>
                  <p>
                    {first.name} ({first.code}) → {last.name} ({last.code});
                    service {s.serviceId}; fictional{' '}
                    {s.provenance.datasetVersion}.
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {layers.length > 0 && (
        <>
          <h3>Selected railway layers</h3>
          <button
            className="secondary"
            onClick={() => {
              const extent = compareTrains(
                layers.filter((l) => l.visible),
                services,
              ).combinedExtent;
              if (!extent) {
                setStatus('No known visible train coordinates to fit.');
                return;
              }
              props.onFit(extent.bounds);
            }}
          >
            Fit visible trains
          </button>
          <ul className="rail-layer-list">
            {layers.map((layer) => {
              const s = resolveTrain(layer, services)?.service,
                name = s
                  ? `${s.train.name} ${s.train.number} · ${layer.fromSequence}–${layer.toSequence}`
                  : `Unavailable reference ${layer.serviceId}`;
              return (
                <li key={layer.id}>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={layer.visible}
                      onChange={(e) =>
                        change(() =>
                          updateTrainLayer(workspace, layer.id, {
                            visible: e.target.checked,
                          }),
                        )
                      }
                    />
                    <span
                      className="group-swatch"
                      style={{ backgroundColor: layer.color }}
                      aria-hidden="true"
                    />
                    {name}
                  </label>
                  <button
                    className="secondary"
                    aria-pressed={active?.id === layer.id}
                    onClick={() => setSelected(layer.id)}
                  >
                    Select railway layer {name}
                  </button>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={compareIds.includes(layer.id)}
                      onChange={(e) =>
                        setCompareIds((old) =>
                          e.target.checked
                            ? [...old, layer.id]
                            : old.filter((id) => id !== layer.id),
                        )
                      }
                    />
                    Compare train {name}
                  </label>
                </li>
              );
            })}
          </ul>
          {active && (
            <TrainDetails
              key={active.id}
              layer={active}
              services={services}
              onChange={(changes) =>
                change(() => updateTrainLayer(workspace, active.id, changes))
              }
              onRemove={() =>
                change(() => removeTrainLayer(workspace, active.id))
              }
              onFit={props.onFit}
              onStation={props.onStation}
            />
          )}
        </>
      )}
      {compareIds.filter((id) => layers.some((l) => l.id === id)).length >=
        2 && (
        <details open>
          <summary>Train comparison</summary>
          {!compared.complete && (
            <p role="status">
              Station comparison unavailable:{' '}
              {compared.unavailableLayerIds.length} selected railway references
              could not be resolved. Known service metrics remain below.
            </p>
          )}
          {compared.complete && (
            <p>
              Common scheduled station IDs:{' '}
              {compared.commonStationIds.join(', ') || 'none'}. Different
              station IDs: {compared.differentStationIds.join(', ') || 'none'}.{' '}
              {compared.trackReason}
            </p>
          )}
          <ul>
            {compared.services.map((m, i) => (
              <li key={`${m.service.serviceId}:${i}`}>
                {m.service.train.name}: {m.stopCount} stop occurrences /{' '}
                {m.uniqueStations} unique stations; scheduled duration{' '}
                {m.durationMinutes ?? 'unknown'}min; scheduled distance{' '}
                {m.scheduledDistanceKm ?? 'unknown'}km; known L2 straight-line
                sum {m.knownStraightLineKm.toFixed(3)}km
                {m.missingCoordinates ? ' (partial, missing coordinates)' : ''}.
                Extent W/S/E/N:{' '}
                {m.extent?.bounds.map((n) => n.toFixed(4)).join(', ') ??
                  'unavailable'}
                .
              </li>
            ))}
          </ul>
          <p>
            Combined known geographical extent W/S/E/N:{' '}
            {compared.combinedExtent?.bounds
              .map((n) => n.toFixed(4))
              .join(', ') ?? 'unavailable'}
            .
          </p>
        </details>
      )}
      {selectedStation && (
        <div
          role="region"
          aria-label="Selected railway station details"
          aria-live="polite"
        >
          <h3>
            {selectedStation.name} ({selectedStation.code})
          </h3>
          <p>
            Canonical ID: {selectedStation.id}.{' '}
            {selectedStation.id.startsWith('IR:')
              ? 'Loko scheduled'
              : 'SYNTHETIC'}{' '}
            station; coordinates{' '}
            {selectedStation.lat === null
              ? 'unavailable'
              : `${selectedStation.lat}, ${selectedStation.lon}`}
            . No live service claim.
          </p>
        </div>
      )}
      {status && <p role="status">{status}</p>}
    </section>
  );
}

function TrainDetails({
  layer,
  services,
  onChange,
  onRemove,
  onFit,
  onStation,
}: {
  layer: RailwayLayer;
  services: RailwayService[];
  onChange: (
    changes: Partial<Pick<RailwayLayer, 'color' | 'accuracyLevel'>>,
  ) => void;
  onRemove: () => void;
  onFit: Props['onFit'];
  onStation: (id: string) => void;
}) {
  const [page, setPage] = useState(0),
    metrics = trainMetrics(layer, services),
    start =
      Math.min(
        page,
        Math.max(0, Math.ceil((metrics?.stops.length ?? 0) / 50) - 1),
      ) * 50;
  return (
    <div aria-label="Selected train controls">
      <label>
        Selected train color
        <input
          type="color"
          value={layer.color}
          onChange={(e) => onChange({ color: e.target.value })}
        />
      </label>
      <label>
        Selected train route accuracy
        <select
          value={layer.accuracyLevel}
          onChange={(e) =>
            onChange({ accuracyLevel: Number(e.target.value) as 1 | 2 })
          }
        >
          <option value="1">L1 — station markers</option>
          <option value="2">L2 — geographical straight connections</option>
        </select>
      </label>
      <button
        className="secondary"
        disabled={!metrics?.extent}
        onClick={() => metrics?.extent && onFit(metrics.extent.bounds)}
      >
        Fit selected train
      </button>
      <button className="text-button" onClick={onRemove}>
        Remove selected train
      </button>
      {!metrics ? (
        <p role="status">
          Dataset/version unavailable. The reference and style are preserved; no
          fallback to a different timetable.
        </p>
      ) : (
        <>
          <p>
            <strong>
              {metrics.service.provenance.kind === 'synthetic'
                ? 'SYNTHETIC'
                : 'Loko schedule'}{' '}
              {metrics.service.train.name} {metrics.service.train.number}
            </strong>
            .{' '}
            {layer.accuracyLevel === 2 && metrics.knownStraightLineKm > 0
              ? 'L2 — straight geographical connections, not tracks'
              : 'L1 — known station markers only'}
            . {metrics.missingCoordinates} stop occurrences lack coordinates;
            gaps are not bridged. L3 estimated network paths and L4 verified
            train routes are unavailable.
          </p>
          {metrics.service.provenance.kind === 'synthetic' ? (
            <p>
              Fictional source {metrics.service.provenance.sourceId}; fixture
              version {metrics.service.provenance.datasetVersion}; fixture
              observation {metrics.service.provenance.observedAt}, not an
              operational timetable validity date. License{' '}
              {metrics.service.provenance.license}. {metrics.stopCount} stop
              occurrences; scheduled duration{' '}
              {metrics.durationMinutes ?? 'unknown'}min; scheduled distance{' '}
              {metrics.scheduledDistanceKm ?? 'unknown'}km. Extent W/S/E/N{' '}
              {metrics.extent?.bounds.map((n) => n.toFixed(4)).join(', ') ??
                'unavailable'}
              .
            </p>
          ) : (
            <p>
              Saved retrieval {layer.retrievedAt ?? 'not recorded'}. Source Loko
              client API; last fetched {metrics.service.provenance.retrievedAt}.
              Schedule validity/refresh cadence and upstream sources are not
              supplied.{' '}
              {layer.journeyDate
                ? `Selected station-pair date ${layer.journeyDate}. `
                : ''}
              Running-days value {metrics.service.runningDays ?? 'unavailable'}{' '}
              (provider encoding; not a daily-operation guarantee).{' '}
              {metrics.stopCount} scheduled stopping occurrences; scheduled
              duration {metrics.durationMinutes ?? 'unknown'}min; provider
              distance {metrics.scheduledDistanceKm ?? 'unknown'}km.{' '}
              {
                metrics.service.stations.find(
                  (s) => s.id === metrics.stops[0].stationId,
                )?.name
              }{' '}
              →{' '}
              {
                metrics.service.stations.find(
                  (s) => s.id === metrics.stops.at(-1)!.stationId,
                )?.name
              }
              . Verify operation before travel.
            </p>
          )}
          <details>
            <summary>Stops and station timetable details</summary>
            <ol start={start + 1}>
              {metrics.stops.slice(start, start + 50).map((stop) => {
                const station = metrics.stationIndex.get(stop.stationId)!;
                return (
                  <li key={stop.sequence}>
                    <button
                      className="text-button"
                      onClick={() => onStation(station.id)}
                    >
                      {station.name} ({station.code}) · stop{stop.sequence}
                    </button>
                    <p>
                      Arrival {scheduledClock(stop.arrivalMinutes)}; departure{' '}
                      {scheduledClock(stop.departureMinutes)} (Asia/Kolkata).
                      Scheduled cumulative distance{' '}
                      {stop.distanceKm ?? 'unknown'}km;{' '}
                      {station.lat === null
                        ? 'coordinates unavailable'
                        : `${station.lat.toFixed(4)}, ${station.lon!.toFixed(4)}`}
                      .{' '}
                      {metrics.service.provenance.kind === 'synthetic'
                        ? 'Fictional schedule.'
                        : 'Provider scheduled stop; no live/validity guarantee.'}
                    </p>
                  </li>
                );
              })}
            </ol>
            {metrics.stops.length > 50 && (
              <>
                <button
                  disabled={start === 0}
                  onClick={() => setPage((n) => Math.max(0, n - 1))}
                >
                  Previous stops
                </button>
                <button
                  disabled={start + 50 >= metrics.stops.length}
                  onClick={() => setPage((n) => n + 1)}
                >
                  Next stops
                </button>
              </>
            )}
          </details>
        </>
      )}
    </div>
  );
}
